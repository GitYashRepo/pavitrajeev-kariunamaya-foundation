import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { ensureBaseConfig } from '@/lib/siteData';
import { categorySchema } from '@/lib/validation';
import { slugify } from '@/lib/constants';
import { logActivity } from '@/lib/activity';
import { CACHE_TAGS, invalidatePublicCache } from '@/lib/cache';
import GalleryCategory from '@/models/GalleryCategory';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    await ensureBaseConfig();
    const categories = await GalleryCategory.find().sort({ order: 1, name: 1 }).lean();
    return NextResponse.json({ categories });
  } catch (err) {
    console.error('GET /api/admin/categories error:', err);
    return NextResponse.json({ error: 'Failed to load categories.' }, { status: 500 });
  }
}

export async function POST(request) {
  const { session, errorResponse } = await requireAdmin(request, ['super_admin', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid category data.' },
        { status: 400 }
      );
    }

    await ensureBaseConfig();
    const slug = slugify(parsed.data.slug || parsed.data.name);
    const exists = await GalleryCategory.findOne({ slug });
    if (exists) {
      return NextResponse.json({ error: 'A category with that name already exists.' }, { status: 409 });
    }

    const category = await GalleryCategory.create({ ...parsed.data, slug });

    await logActivity({
      session,
      action: 'create',
      entityType: 'category',
      entityId: category._id,
      summary: `Created gallery category "${category.name}"`,
    });

    invalidatePublicCache([CACHE_TAGS.CATEGORIES]);
    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    console.error('POST /api/admin/categories error:', err);
    return NextResponse.json({ error: 'Failed to create category.' }, { status: 500 });
  }
}
