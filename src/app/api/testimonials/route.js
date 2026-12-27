import { NextResponse } from 'next/server';
import { getPublishedTestimonials } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const testimonials = await getPublishedTestimonials();
    return NextResponse.json({ testimonials });
  } catch (err) {
    console.error('GET /api/testimonials error:', err);
    return NextResponse.json({ error: 'Failed to load testimonials.' }, { status: 500 });
  }
}
