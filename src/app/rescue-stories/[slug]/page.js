import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Heart, MapPin, Stethoscope } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { BeforeAfterSlider } from '@/components/ui/BeforeAfterSlider';
import { getSiteContent, getStoryBySlug } from '@/lib/siteData';
import { formatDate } from '@/lib/constants';
import { getYouTubeEmbedUrl } from '@/lib/youtube';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const story = await getStoryBySlug(slug);
  if (!story) return { title: 'Rescue Story Not Found' };
  return {
    title: `${story.dogName} — Rescue Story`,
    description: story.shortSummary || story.rescueDescription?.slice(0, 155),
    openGraph: {
      title: `${story.dogName} — Pavitra Jeev Karunamaya Foundation`,
      description: story.shortSummary || story.medicalCondition,
      images: story.afterImageUrl || story.beforeImageUrl ? [story.afterImageUrl || story.beforeImageUrl] : [],
    },
  };
}

export default async function RescueStoryDetailPage({ params }) {
  const { slug } = await params;
  const [siteContent, story] = await Promise.all([getSiteContent(), getStoryBySlug(slug)]);

  if (!story) notFound();

  const cover = story.afterImageUrl || story.beforeImageUrl || story.photos?.[0]?.url || '/images/work-rescue.jpg';

  return (
    <PublicShell siteContent={siteContent}>
      <article className="pb-24 pt-28 sm:pt-36">
        <div className="editorial-container max-w-4xl">
          <Link
            href="/rescue-stories"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-forest-700 hover:text-terracotta-600"
          >
            <ArrowLeft className="h-4 w-4" />
            All Rescue Stories
          </Link>

          <div className="mt-6">
            <span className="inline-flex rounded-full bg-forest-100 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-forest-800">
              {story.status}
            </span>
            <h1 className="mt-4 font-display text-4xl font-medium tracking-tight text-forest-900 sm:text-5xl lg:text-6xl">
              {story.dogName}
            </h1>
            <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-terracotta-600">
              <Stethoscope className="h-4 w-4" />
              {story.medicalCondition}
            </p>
            <div className="mt-4 flex flex-wrap gap-5 text-sm text-charcoal-500">
              {story.rescueDate && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-forest-600" />
                  Rescued {formatDate(story.rescueDate)}
                </span>
              )}
              {story.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-forest-600" />
                  {story.location}
                </span>
              )}
            </div>
          </div>

          {/* Interactive Before & After or Hero Photo */}
          <div className="mt-10">
            {story.beforeImageUrl && story.afterImageUrl ? (
              <div>
                <BeforeAfterSlider
                  beforeSrc={story.beforeImageUrl}
                  afterSrc={story.afterImageUrl}
                  dogName={story.dogName}
                />
                <p className="mt-2.5 text-center text-xs text-charcoal-500">
                  Drag the slider left or right to compare before rescue and after recovery.
                </p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-3xl border border-cream-400 shadow-editorial">
                <img src={cover} alt={story.dogName} className="aspect-[16/10] w-full object-cover" />
              </div>
            )}
          </div>

          {/* Story narrative */}
          <div className="mt-12 space-y-10">
            <section>
              <h2 className="font-display text-2xl font-medium text-forest-900">The Rescue</h2>
              <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-charcoal-700">
                {story.rescueDescription}
              </p>
            </section>

            {story.treatmentDetails && (
              <section className="rounded-3xl border border-cream-400 bg-cream-50 p-7 sm:p-8">
                <h2 className="font-display text-2xl font-medium text-forest-900">
                  Treatment &amp; Veterinary Care
                </h2>
                <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-charcoal-700">
                  {story.treatmentDetails}
                </p>
              </section>
            )}

            {story.recoveryJourney && (
              <section>
                <h2 className="font-display text-2xl font-medium text-forest-900">
                  Recovery Journey
                </h2>
                <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-charcoal-700">
                  {story.recoveryJourney}
                </p>
              </section>
            )}

            {/* Additional photos */}
            {story.photos?.length > 0 && (
              <section>
                <h2 className="font-display text-2xl font-medium text-forest-900">
                  Photo Timeline
                </h2>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {story.photos.map((photo, idx) => (
                    <figure
                      key={`${photo.url}-${idx}`}
                      className="overflow-hidden rounded-3xl border border-cream-400 bg-cream-50"
                    >
                      <img
                        src={photo.url}
                        alt={photo.caption || `${story.dogName} photo ${idx + 1}`}
                        className="aspect-[4/3] w-full object-cover"
                      />
                      {photo.caption && (
                        <figcaption className="p-4 text-xs text-charcoal-600">
                          {photo.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              </section>
            )}

            {/* Videos */}
            {story.videos?.length > 0 && (
              <section>
                <h2 className="font-display text-2xl font-medium text-forest-900">
                  Rescue &amp; Recovery Videos
                </h2>
                <div className="mt-5 space-y-5">
                  {story.videos.map((vid, idx) => {
                    const ytEmbed = vid.type === 'youtube' ? getYouTubeEmbedUrl(vid.url) : null;
                    return (
                      <div
                        key={`${vid.url}-${idx}`}
                        className="overflow-hidden rounded-3xl border border-cream-400 bg-charcoal-900 shadow-soft"
                      >
                        <div className="aspect-video w-full">
                          {ytEmbed ? (
                            <iframe
                              src={ytEmbed}
                              title={vid.title || `${story.dogName} video`}
                              className="h-full w-full"
                              allowFullScreen
                            />
                          ) : (
                            <video
                              src={vid.url}
                              poster={vid.thumbnailUrl || undefined}
                              controls
                              playsInline
                              className="h-full w-full object-contain"
                            />
                          )}
                        </div>
                        {vid.title && (
                          <p className="bg-cream-50 px-5 py-3 text-sm font-medium text-forest-900">
                            {vid.title}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>

          {/* Support CTA */}
          <div className="mt-16 rounded-3xl bg-forest-800 p-8 text-center text-cream-50 sm:p-10">
            <h2 className="font-display text-2xl font-medium sm:text-3xl">
              Help give the next stray dog a second chance.
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm text-cream-200/80">
              Your support funds emergency rescues, veterinary medicines, and safe recovery care.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/donate" className="btn-accent">
                <Heart className="h-4 w-4 fill-current" />
                Support Our Mission
              </Link>
              <Link href="/volunteer" className="btn-ghost-light">
                Become a Volunteer
              </Link>
            </div>
          </div>
        </div>
      </article>
    </PublicShell>
  );
}
