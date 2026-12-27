import { PublicShell } from '@/components/layout/PublicShell';
import { PageHero } from '@/components/public/PageHero';
import { VideoGalleryGrid } from '@/components/public/VideoGalleryGrid';
import { getPublishedCategories, getPublishedMedia, getSiteContent } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Videos',
  description:
    'Watch rescue operations, medical treatments, rehabilitation journeys, feeding drives, and animal welfare awareness videos.',
};

export default async function VideosPage() {
  const [siteContent, videos, categories] = await Promise.all([
    getSiteContent(),
    getPublishedMedia({ mediaType: 'video' }),
    getPublishedCategories('video'),
  ]);

  return (
    <PublicShell siteContent={siteContent}>
      <PageHero
        eyebrow="Motion & Storytelling"
        title="Rescue & Awareness Videos"
        description="Witness urgent rescues, veterinary recoveries, feeding routes, and awareness campaigns—uploaded directly and curated from YouTube."
        imageUrl="/images/mission-sanctuary.jpg"
      />

      <section className="py-16 sm:py-24">
        <div className="editorial-container">
          <VideoGalleryGrid videos={videos} categories={categories} />
        </div>
      </section>
    </PublicShell>
  );
}
