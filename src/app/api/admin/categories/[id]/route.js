import { NextResponse } from 'next/server';
import { connectDB, isValidObjectId } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { categorySchema } from '@/lib/validation';
import { slugify } from '@/lib/constants';
import { logActivity } from '@/lib/activity';
import { CACHE_TAGS, invalidatePublicCache } from '@/lib/cache';
import GalleryCategory from '@/models/GalleryCategory';

export async function PUT(request, context) {
  const { session, errorResponse } = await requireAdmin(request, ['super_admin', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid category ID.' }, { status: 400 });
    }

    const body = await request.json();
    const parsed = categorySchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid category update.' },
        { status: 400 }
      );
    }

    await connectDB();
    const update = { ...parsed.data };
    if (update.slug) update.slug = slugify(update.slug);

    const category = await GalleryCategory.findByIdAndUpdate(id, { $set: update }, { new: true }).lean();
    if (!category) return NextResponse.json({ error: 'Category not found.' }, { status: 404 });

    await logActivity({
      session,
      action: 'update',
      entityType: 'category',
      entityId: category._id,
      summary: `Updated category "${category.name}"`,
    });

    invalidatePublicCache([CACHE_TAGS.CATEGORIES]);
    return NextResponse.json({ category });
  } catch (err) {
    console.error('PUT /api/admin/categories/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update category.' }, { status: 500 });
  }
}

export async function DELETE(request, context) {
  const { session, errorResponse } = await requireAdmin(request, ['super_admin', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid category ID.' }, { status: 400 });
    }

    await connectDB();
    const deleted = await GalleryCategory.findByIdAndDelete(id).lean();
    if (!deleted) return NextResponse.json({ error: 'Category not found.' }, { status: 404 });

    await logActivity({
      session,
      action: 'delete',
      entityType: 'category',
      entityId: id,
      summary: `Deleted category "${deleted.name}"`,
    });

    invalidatePublicCache([CACHE_TAGS.CATEGORIES]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('DELETE /api/admin/categories/[id] error:', err);
    return NextResponse.json({ error: 'Failed to delete category.' }, { status: 500 });
  }
}
