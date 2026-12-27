import { NextResponse } from 'next/server';
import { ensureBaseConfig, getPublishedCategories, getPublishedWorkPillars } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [siteContent, workPillars, categories] = await Promise.all([
      ensureBaseConfig(),
      getPublishedWorkPillars(),
      getPublishedCategories(),
    ]);
    return NextResponse.json({ siteContent, workPillars, categories });
  } catch (err) {
    console.error('GET /api/content error:', err);
    return NextResponse.json({ error: 'Failed to load site content.' }, { status: 500 });
  }
}
