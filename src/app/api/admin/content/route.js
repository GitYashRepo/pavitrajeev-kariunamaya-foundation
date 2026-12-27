import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { ensureBaseConfig } from '@/lib/siteData';
import { logActivity } from '@/lib/activity';
import { CACHE_TAGS, invalidatePublicCache } from '@/lib/cache';
import SiteContent from '@/models/SiteContent';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    const content = await ensureBaseConfig();
    return NextResponse.json({ content });
  } catch (err) {
    console.error('GET /api/admin/content error:', err);
    return NextResponse.json({ error: 'Failed to load website content.' }, { status: 500 });
  }
}

export async function PUT(request) {
  const { session, errorResponse } = await requireAdmin(request, ['super_admin', 'admin']);
  if (errorResponse) return errorResponse;

  try {
    await ensureBaseConfig();
    const body = await request.json();

    const allowedKeys = [
      'organizationName',
      'tagline',
      'hero',
      'about',
      'missionVision',
      'impactStats',
      'contact',
      'socialLinks',
      'donationInfo',
      'footer',
      'sectionVisibility',
    ];

    const update = {};
    for (const key of allowedKeys) {
      if (body[key] !== undefined) {
        update[key] = body[key];
      }
    }

    const updated = await SiteContent.findOneAndUpdate(
      { singletonKey: 'main' },
      { $set: update },
      { new: true, runValidators: true }
    ).lean();

    const changedSections = Object.keys(update).join(', ');
    await logActivity({
      session,
      action: 'update',
      entityType: 'site_content',
      entityId: updated?._id,
      summary: `Updated website content sections: ${changedSections || 'general'}`,
    });

    invalidatePublicCache([CACHE_TAGS.CONTENT]);
    return NextResponse.json({ content: updated, ok: true });
  } catch (err) {
    console.error('PUT /api/admin/content error:', err);
    return NextResponse.json({ error: 'Failed to update website content.' }, { status: 500 });
  }
}
