import { NextResponse } from 'next/server';
import { connectDB, isValidObjectId } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { deleteFromStorage } from '@/lib/storage';
import { mediaMetaUpdateSchema } from '@/lib/validation';
import { logActivity } from '@/lib/activity';
import { CACHE_TAGS, invalidatePublicCache } from '@/lib/cache';
import MediaItem from '@/models/MediaItem';

export async function PUT(request, context) {
  const { session, errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid media ID.' }, { status: 400 });
    }

    const body = await request.json();
    const parsed = mediaMetaUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid update fields.' },
        { status: 400 }
      );
    }

    await connectDB();
    const item = await MediaItem.findByIdAndUpdate(
      id,
      { $set: parsed.data },
      { new: true }
    ).lean();

    if (!item) {
      return NextResponse.json({ error: 'Media item not found.' }, { status: 404 });
    }

    await logActivity({
      session,
      action: 'update',
      entityType: item.mediaType,
      entityId: item._id,
      summary: `Updated ${item.mediaType} "${item.title}"`,
    });

    invalidatePublicCache([CACHE_TAGS.MEDIA]);
    return NextResponse.json({ item });
  } catch (err) {
    console.error('PUT /api/admin/media/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update media item.' }, { status: 500 });
  }
}

export async function DELETE(request, context) {
  const { session, errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid media ID.' }, { status: 400 });
    }

    await connectDB();
    const item = await MediaItem.findByIdAndDelete(id).lean();
    if (!item) {
      return NextResponse.json({ error: 'Media item not found.' }, { status: 404 });
    }

    if (item.sourceType === 'upload' && item.publicId) {
      await deleteFromStorage({
        storageProvider: item.storageProvider,
        publicId: item.publicId,
        mediaType: item.mediaType,
      });
    }

    await logActivity({
      session,
      action: 'delete',
      entityType: item.mediaType,
      entityId: id,
      summary: `Deleted ${item.mediaType} "${item.title}"`,
    });

    invalidatePublicCache([CACHE_TAGS.MEDIA]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/admin/media/[id] error:', err);
    return NextResponse.json({ error: 'Failed to delete media item.' }, { status: 500 });
  }
}
