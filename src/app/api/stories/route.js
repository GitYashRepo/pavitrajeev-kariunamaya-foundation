import { NextResponse } from 'next/server';
import { getPublishedStories } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const featured = searchParams.get('featured') === 'true';
    const limit = parseInt(searchParams.get('limit') || '0', 10) || 0;
    const stories = await getPublishedStories({ featuredOnly: featured, limit });
    return NextResponse.json({ stories });
  } catch (err) {
    console.error('GET /api/stories error:', err);
    return NextResponse.json({ error: 'Failed to load rescue stories.' }, { status: 500 });
  }
}
