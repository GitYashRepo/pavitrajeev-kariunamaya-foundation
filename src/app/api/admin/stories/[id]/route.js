import { NextResponse } from 'next/server';
import { connectDB, isValidObjectId } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { rescueStorySchema } from '@/lib/validation';
import { slugify } from '@/lib/constants';
import { logActivity } from '@/lib/activity';
import { CACHE_TAGS, invalidatePublicCache } from '@/lib/cache';
import RescueStory from '@/models/RescueStory';

export async function GET(request, context) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid story ID.' }, { status: 400 });
    }
    await connectDB();
    const story = await RescueStory.findById(id).lean();
    if (!story) return NextResponse.json({ error: 'Story not found.' }, { status: 404 });
    return NextResponse.json({ story });
  } catch (err) {
    console.error('GET /api/admin/stories/[id] error:', err);
    return NextResponse.json({ error: 'Failed to load story.' }, { status: 500 });
  }
}

export async function PUT(request, context) {
  const { session, errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid story ID.' }, { status: 400 });
    }

    const body = await request.json();
    const parsed = rescueStorySchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid story update.' },
        { status: 400 }
      );
    }

    await connectDB();
    const update = { ...parsed.data };
    if (update.slug) update.slug = slugify(update.slug);
    if (update.rescueDate !== undefined) {
      update.rescueDate = update.rescueDate ? new Date(update.rescueDate) : null;
    }

    const story = await RescueStory.findByIdAndUpdate(id, { $set: update }, { new: true }).lean();
    if (!story) return NextResponse.json({ error: 'Story not found.' }, { status: 404 });

    await logActivity({
      session,
      action: 'update',
      entityType: 'rescue_story',
      entityId: story._id,
      summary: `Updated rescue story for "${story.dogName}"`,
    });

    invalidatePublicCache([CACHE_TAGS.STORIES]);
    return NextResponse.json({ story });
  } catch (err) {
    console.error('PUT /api/admin/stories/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update story.' }, { status: 500 });
  }
}

export async function DELETE(request, context) {
  const { session, errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid story ID.' }, { status: 400 });
    }

    await connectDB();
    const deleted = await RescueStory.findByIdAndDelete(id).lean();
    if (!deleted) return NextResponse.json({ error: 'Story not found.' }, { status: 404 });

    await logActivity({
      session,
      action: 'delete',
      entityType: 'rescue_story',
      entityId: id,
      summary: `Deleted rescue story for "${deleted.dogName}"`,
    });

    invalidatePublicCache([CACHE_TAGS.STORIES]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/admin/stories/[id] error:', err);
    return NextResponse.json({ error: 'Failed to delete story.' }, { status: 500 });
  }
}
