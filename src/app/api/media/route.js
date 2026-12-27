import { NextResponse } from 'next/server';
import { getPublishedMedia } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const mediaType = searchParams.get('mediaType') || undefined;
    const category = searchParams.get('category') || undefined;
    const websiteSection = searchParams.get('websiteSection') || undefined;
    const limit = parseInt(searchParams.get('limit') || '0', 10) || 0;

    const items = await getPublishedMedia({ mediaType, category, websiteSection, limit });
    return NextResponse.json({ items });
  } catch (err) {
    console.error('GET /api/media error:', err);
    return NextResponse.json({ error: 'Failed to load media.' }, { status: 500 });
  }
}
