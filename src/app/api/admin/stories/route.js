import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { rescueStorySchema } from '@/lib/validation';
import { slugify } from '@/lib/constants';
import { logActivity } from '@/lib/activity';
import { CACHE_TAGS, invalidatePublicCache } from '@/lib/cache';
import RescueStory from '@/models/RescueStory';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const stories = await RescueStory.find().sort({ isFeatured: -1, createdAt: -1 }).lean();
    return NextResponse.json({ stories });
  } catch (err) {
    console.error('GET /api/admin/stories error:', err);
    return NextResponse.json({ error: 'Failed to load rescue stories.' }, { status: 500 });
  }
}

export async function POST(request) {
  const { session, errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = rescueStorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid rescue story data.' },
        { status: 400 }
      );
    }

    await connectDB();
    const baseSlug = slugify(parsed.data.slug || parsed.data.dogName || 'rescue-story');
    const existing = await RescueStory.findOne({ slug: baseSlug });
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const story = await RescueStory.create({
      ...parsed.data,
      slug,
      rescueDate: parsed.data.rescueDate ? new Date(parsed.data.rescueDate) : null,
    });

    await logActivity({
      session,
      action: 'create',
      entityType: 'rescue_story',
      entityId: story._id,
      summary: `Created rescue story for "${story.dogName}"`,
    });

    invalidatePublicCache([CACHE_TAGS.STORIES]);
    return NextResponse.json({ story }, { status: 201 });
  } catch (err) {
    console.error('POST /api/admin/stories error:', err);
    return NextResponse.json({ error: 'Failed to create rescue story.' }, { status: 500 });
  }
}
