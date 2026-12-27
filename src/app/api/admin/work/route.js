import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { ensureBaseConfig } from '@/lib/siteData';
import { workPillarSchema } from '@/lib/validation';
import { slugify } from '@/lib/constants';
import { logActivity } from '@/lib/activity';
import { CACHE_TAGS, invalidatePublicCache } from '@/lib/cache';
import WorkPillar from '@/models/WorkPillar';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    await ensureBaseConfig();
    const pillars = await WorkPillar.find().sort({ order: 1, createdAt: 1 }).lean();
    return NextResponse.json({ pillars });
  } catch (err) {
    console.error('GET /api/admin/work error:', err);
    return NextResponse.json({ error: 'Failed to load work pillars.' }, { status: 500 });
  }
}

export async function POST(request) {
  const { session, errorResponse } = await requireAdmin(request, ['super_admin', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = workPillarSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid work pillar data.' },
        { status: 400 }
      );
    }

    await ensureBaseConfig();
    const slug = slugify(parsed.data.slug || parsed.data.title);
    const exists = await WorkPillar.findOne({ slug });
    const finalSlug = exists ? `${slug}-${Date.now().toString().slice(-4)}` : slug;

    const pillar = await WorkPillar.create({ ...parsed.data, slug: finalSlug });

    await logActivity({
      session,
      action: 'create',
      entityType: 'work_pillar',
      entityId: pillar._id,
      summary: `Created work pillar "${pillar.title}"`,
    });

    invalidatePublicCache([CACHE_TAGS.WORK]);
    return NextResponse.json({ pillar }, { status: 201 });
  } catch (err) {
    console.error('POST /api/admin/work error:', err);
    return NextResponse.json({ error: 'Failed to create work pillar.' }, { status: 500 });
  }
}
