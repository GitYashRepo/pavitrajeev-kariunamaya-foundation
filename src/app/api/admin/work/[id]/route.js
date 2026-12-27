import { NextResponse } from 'next/server';
import { connectDB, isValidObjectId } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { workPillarSchema } from '@/lib/validation';
import { slugify } from '@/lib/constants';
import { logActivity } from '@/lib/activity';
import { CACHE_TAGS, invalidatePublicCache } from '@/lib/cache';
import WorkPillar from '@/models/WorkPillar';

export async function PUT(request, context) {
  const { session, errorResponse } = await requireAdmin(request, ['super_admin', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid pillar ID.' }, { status: 400 });
    }

    const body = await request.json();
    const parsed = workPillarSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid work pillar update.' },
        { status: 400 }
      );
    }

    await connectDB();
    const update = { ...parsed.data };
    if (update.slug) update.slug = slugify(update.slug);

    const pillar = await WorkPillar.findByIdAndUpdate(id, { $set: update }, { new: true }).lean();
    if (!pillar) {
      return NextResponse.json({ error: 'Work pillar not found.' }, { status: 404 });
    }

    await logActivity({
      session,
      action: 'update',
      entityType: 'work_pillar',
      entityId: pillar._id,
      summary: `Updated work pillar "${pillar.title}"`,
    });

    invalidatePublicCache([CACHE_TAGS.WORK]);
    return NextResponse.json({ pillar });
  } catch (err) {
    console.error('PUT /api/admin/work/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update work pillar.' }, { status: 500 });
  }
}

export async function DELETE(request, context) {
  const { session, errorResponse } = await requireAdmin(request, ['super_admin', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid pillar ID.' }, { status: 400 });
    }

    await connectDB();
    const deleted = await WorkPillar.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json({ error: 'Work pillar not found.' }, { status: 404 });
    }

    await logActivity({
      session,
      action: 'delete',
      entityType: 'work_pillar',
      entityId: id,
      summary: `Deleted work pillar "${deleted.title}"`,
    });

    invalidatePublicCache([CACHE_TAGS.WORK]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/admin/work/[id] error:', err);
    return NextResponse.json({ error: 'Failed to delete work pillar.' }, { status: 500 });
  }
}
