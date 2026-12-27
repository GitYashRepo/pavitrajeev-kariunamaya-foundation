import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { testimonialSchema } from '@/lib/validation';
import { logActivity } from '@/lib/activity';
import { CACHE_TAGS, invalidatePublicCache } from '@/lib/cache';
import Testimonial from '@/models/Testimonial';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const testimonials = await Testimonial.find().sort({ order: 1, createdAt: -1 }).lean();
    return NextResponse.json({ testimonials });
  } catch (err) {
    console.error('GET /api/admin/testimonials error:', err);
    return NextResponse.json({ error: 'Failed to load testimonials.' }, { status: 500 });
  }
}

export async function POST(request) {
  const { session, errorResponse } = await requireAdmin(request, ['super_admin', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = testimonialSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid testimonial data.' },
        { status: 400 }
      );
    }

    await connectDB();
    const testimonial = await Testimonial.create(parsed.data);

    await logActivity({
      session,
      action: 'create',
      entityType: 'testimonial',
      entityId: testimonial._id,
      summary: `Added testimonial from "${testimonial.authorName}"`,
    });

    invalidatePublicCache([CACHE_TAGS.TESTIMONIALS]);
    return NextResponse.json({ testimonial }, { status: 201 });
  } catch (err) {
    console.error('POST /api/admin/testimonials error:', err);
    return NextResponse.json({ error: 'Failed to create testimonial.' }, { status: 500 });
  }
}
