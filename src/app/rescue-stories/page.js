import Link from 'next/link';
import { Heart } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { PageHero } from '@/components/public/PageHero';
import { StoryCard } from '@/components/public/StoryCard';
import { getPublishedStories, getSiteContent } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Rescue Stories',
  description:
    'Read real documented rescue, medical treatment, and recovery journeys of stray dogs helped by Pavitra Jeev Karunamaya Foundation.',
};

export default async function RescueStoriesPage() {
  const [siteContent, stories] = await Promise.all([
    getSiteContent(),
    getPublishedStories(),
  ]);

  return (
    <PublicShell siteContent={siteContent}>
      <PageHero
        eyebrow="Real Cases & Recoveries"
        title="Rescue Stories"
        description="Every name carries a journey from distress toward safety, veterinary care, and healing."
        imageUrl="/images/work-rescue.jpg"
      />

      <section className="py-20 sm:py-24">
        <div className="editorial-container">
          {stories.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-cream-500/80 bg-cream-50 px-6 py-20 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-50 text-forest-700">
                <Heart className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-medium text-forest-900">
                No rescue stories published yet
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-charcoal-500">
                Our team publishes genuine, documented rescues—including photographs, treatments, and recovery updates—directly through the admin dashboard.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link href="/contact?tab=rescue" className="btn-primary">
                  Report a Rescue Case
                </Link>
                <Link href="/donate" className="btn-secondary">
                  Support Our Work
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {stories.map((story) => (
                <StoryCard key={story._id || story.slug} story={story} />
              ))}
            </div>
          )}
        </div>
      </section>
    </PublicShell>
  );
}
