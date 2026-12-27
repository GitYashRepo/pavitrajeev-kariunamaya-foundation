import { NextResponse } from 'next/server';
import { connectDB, isValidObjectId } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { testimonialSchema } from '@/lib/validation';
import { logActivity } from '@/lib/activity';
import { CACHE_TAGS, invalidatePublicCache } from '@/lib/cache';
import Testimonial from '@/models/Testimonial';

export async function PUT(request, context) {
  const { session, errorResponse } = await requireAdmin(request, ['super_admin', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid testimonial ID.' }, { status: 400 });
    }
    const body = await request.json();
    const parsed = testimonialSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid update data.' },
        { status: 400 }
      );
    }

    await connectDB();
    const testimonial = await Testimonial.findByIdAndUpdate(id, { $set: parsed.data }, { new: true }).lean();
    if (!testimonial) return NextResponse.json({ error: 'Testimonial not found.' }, { status: 404 });

    await logActivity({
      session,
      action: 'update',
      entityType: 'testimonial',
      entityId: testimonial._id,
      summary: `Updated testimonial from "${testimonial.authorName}"`,
    });

    invalidatePublicCache([CACHE_TAGS.TESTIMONIALS]);
    return NextResponse.json({ testimonial });
  } catch (err) {
    console.error('PUT /api/admin/testimonials/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update testimonial.' }, { status: 500 });
  }
}

export async function DELETE(request, context) {
  const { session, errorResponse } = await requireAdmin(request, ['super_admin', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid testimonial ID.' }, { status: 400 });
    }

    await connectDB();
    const deleted = await Testimonial.findByIdAndDelete(id).lean();
    if (!deleted) return NextResponse.json({ error: 'Testimonial not found.' }, { status: 404 });

    await logActivity({
      session,
      action: 'delete',
      entityType: 'testimonial',
      entityId: id,
      summary: `Deleted testimonial from "${deleted.authorName}"`,
    });

    invalidatePublicCache([CACHE_TAGS.TESTIMONIALS]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/admin/testimonials/[id] error:', err);
    return NextResponse.json({ error: 'Failed to delete testimonial.' }, { status: 500 });
  }
}
