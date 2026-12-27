import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { isCloudinaryConfigured } from '@/lib/storage';
import { ensureBaseConfig } from '@/lib/siteData';
import RescueStory from '@/models/RescueStory';
import MediaItem from '@/models/MediaItem';
import WorkPillar from '@/models/WorkPillar';
import Enquiry from '@/models/Enquiry';
import Testimonial from '@/models/Testimonial';
import GalleryCategory from '@/models/GalleryCategory';
import ActivityLog from '@/models/ActivityLog';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  const { session, errorResponse } = await requireAdmin(request);
  if (errorResponse) return errorResponse;

  try {
    await connectDB();
    const content = await ensureBaseConfig();

    const [
      totalStories,
      publishedStories,
      totalImages,
      totalVideos,
      publishedWorkPillars,
      volunteerEnquiries,
      contactEnquiries,
      donationEnquiries,
      rescueRequests,
      newEnquiries,
      totalTestimonials,
      totalCategories,
      recentEnquiries,
      recentActivities,
    ] = await Promise.all([
      RescueStory.countDocuments(),
      RescueStory.countDocuments({ isPublished: true }),
      MediaItem.countDocuments({ mediaType: 'image' }),
      MediaItem.countDocuments({ mediaType: 'video' }),
      WorkPillar.countDocuments({ isPublished: true }),
      Enquiry.countDocuments({ type: 'volunteer' }),
      Enquiry.countDocuments({ type: 'contact' }),
      Enquiry.countDocuments({ type: 'donation' }),
      Enquiry.countDocuments({ type: 'rescue_request' }),
      Enquiry.countDocuments({ status: 'new' }),
      Testimonial.countDocuments({ isPublished: true }),
      GalleryCategory.countDocuments({ isActive: true }),
      Enquiry.find().sort({ createdAt: -1 }).limit(6).lean(),
      ActivityLog.find().sort({ createdAt: -1 }).limit(12).lean(),
    ]);

    const publishedSections = content?.sectionVisibility
      ? Object.values(content.sectionVisibility).filter(Boolean).length
      : 0;

    return NextResponse.json({
      user: session,
      storageProvider: isCloudinaryConfigured() ? 'cloudinary' : 'local',
      stats: {
        totalStories,
        publishedStories,
        totalImages,
        totalVideos,
        publishedSections,
        publishedWorkPillars,
        volunteerEnquiries,
        contactEnquiries,
        donationEnquiries,
        rescueRequests,
        newEnquiries,
        totalTestimonials,
        totalCategories,
      },
      recentEnquiries,
      recentActivities,
    });
  } catch (err) {
    console.error('GET /api/admin/overview error:', err);
    return NextResponse.json({ error: 'Failed to load dashboard overview.' }, { status: 500 });
  }
}
