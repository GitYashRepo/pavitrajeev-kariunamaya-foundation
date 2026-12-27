import { PublicShell } from '@/components/layout/PublicShell';
import { PageHero } from '@/components/public/PageHero';
import { PhotoGalleryGrid } from '@/components/public/PhotoGalleryGrid';
import { getPublishedCategories, getPublishedMedia, getSiteContent } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Media Gallery',
  description:
    'Browse verified photographs of rescue operations, medical treatments, street dog feeding drives, recovered dogs, and volunteers.',
};

export default async function GalleryPage() {
  const [siteContent, images, categories] = await Promise.all([
    getSiteContent(),
    getPublishedMedia({ mediaType: 'image' }),
    getPublishedCategories('image'),
  ]);

  return (
    <PublicShell siteContent={siteContent}>
      <PageHero
        eyebrow="Photographs From the Field"
        title="Media Gallery"
        description="Authentic glimpses of rescue missions, medical healing, feeding drives, recovered companions, and community volunteers."
        imageUrl="/images/work-awareness.jpg"
      />

      <section className="py-16 sm:py-24">
        <div className="editorial-container">
          <PhotoGalleryGrid images={images} categories={categories} />
        </div>
      </section>
    </PublicShell>
  );
}
