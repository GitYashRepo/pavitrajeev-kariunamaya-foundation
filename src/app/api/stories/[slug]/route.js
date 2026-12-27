import { NextResponse } from 'next/server';
import { getStoryBySlug } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export async function GET(request, context) {
  try {
    const { slug } = await context.params;
    const story = await getStoryBySlug(slug);
    if (!story) {
      return NextResponse.json({ error: 'Rescue story not found.' }, { status: 404 });
    }
    return NextResponse.json({ story });
  } catch (err) {
    console.error('GET /api/stories/[slug] error:', err);
    return NextResponse.json({ error: 'Failed to load rescue story.' }, { status: 500 });
  }
}
