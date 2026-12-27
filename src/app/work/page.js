import Link from 'next/link';
import { CheckCircle2, Heart } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { PageHero } from '@/components/public/PageHero';
import { FadeUp } from '@/components/ui/MotionPrimitives';
import { WorkIcon } from '@/components/ui/WorkIcon';
import { getPublishedMedia, getPublishedWorkPillars, getSiteContent } from '@/lib/siteData';
import { getYouTubeEmbedUrl } from '@/lib/youtube';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Our Work',
  description:
    'Explore emergency animal rescue, veterinary treatment, street dog feeding, vaccination drives, rehabilitation, and community awareness programs.',
};

export default async function WorkPage() {
  const [siteContent, pillars, workMedia] = await Promise.all([
    getSiteContent(),
    getPublishedWorkPillars(),
    getPublishedMedia({ limit: 40 }),
  ]);

  return (
    <PublicShell siteContent={siteContent}>
      <PageHero
        eyebrow="Programs & Care"
        title="Our Work"
        description="Six connected pillars of care designed to rescue, heal, nourish, protect, and uplift stray dogs and vulnerable animals."
        imageUrl="/images/work-feeding.jpg"
      />

      <section className="py-20 sm:py-28">
        <div className="editorial-container space-y-24">
          {pillars.map((pillar, idx) => {
            const reversed = idx % 2 === 1;
            const linkedImages = workMedia.filter(
              (m) =>
                m.mediaType === 'image' &&
                (m.workPillarSlug === pillar.slug ||
                  (pillar.slug === 'medical-treatment' && m.websiteSection === 'medical_treatment') ||
                  (pillar.slug === 'street-dog-feeding' && m.websiteSection === 'feeding_drives'))
            );
            const ytEmbed =
              pillar.videoType === 'youtube' && pillar.videoUrl
                ? getYouTubeEmbedUrl(pillar.videoUrl)
                : null;

            return (
              <div
                key={pillar.slug || pillar._id}
                id={pillar.slug}
                className="scroll-mt-28 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14"
              >
                <FadeUp className={`lg:col-span-6 ${reversed ? 'lg:order-2' : ''}`}>
                  <div className="overflow-hidden rounded-[2rem] border border-cream-400 bg-cream-200 shadow-editorial">
                    {ytEmbed ? (
                      <div className="aspect-video w-full bg-black">
                        <iframe
                          src={ytEmbed}
                          title={pillar.title}
                          className="h-full w-full"
                          allowFullScreen
                        />
                      </div>
                    ) : pillar.videoType === 'upload' && pillar.videoUrl ? (
                      <video
                        src={pillar.videoUrl}
                        poster={pillar.imageUrl || undefined}
                        controls
                        playsInline
                        className="aspect-video w-full bg-black object-cover"
                      />
                    ) : (
                      <img
                        src={pillar.imageUrl || '/images/work-rescue.jpg'}
                        alt={pillar.title}
                        className="aspect-[4/3] w-full object-cover"
                      />
                    )}
                  </div>

                  {linkedImages.length > 0 && (
                    <div className="mt-4 grid grid-cols-3 gap-3">
                      {linkedImages.slice(0, 3).map((img) => (
                        <div key={img._id} className="overflow-hidden rounded-2xl border border-cream-400">
                          <img
                            src={img.url}
                            alt={img.title}
                            className="aspect-square w-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </FadeUp>

                <FadeUp delay={0.08} className={`lg:col-span-6 ${reversed ? 'lg:order-1' : ''}`}>
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-700 text-cream-50 shadow-soft">
                    <WorkIcon name={pillar.iconKey} className="h-5 w-5" />
                  </div>
                  <h2 className="mt-5 font-display text-3xl font-medium text-forest-900 sm:text-4xl">
                    {pillar.title}
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-charcoal-700">
                    {pillar.fullDescription || pillar.shortDescription}
                  </p>

                  {pillar.highlights?.length > 0 && (
                    <ul className="mt-6 space-y-2.5">
                      {pillar.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2.5 text-sm text-charcoal-700">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-terracotta-500" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="mt-8 flex flex-wrap gap-3">
                    <Link href="/donate" className="btn-accent py-2.5">
                      <Heart className="h-4 w-4 fill-current" />
                      Support This Program
                    </Link>
                    <Link href="/volunteer" className="btn-secondary py-2.5">
                      Volunteer
                    </Link>
                  </div>
                </FadeUp>
              </div>
            );
          })}
        </div>
      </section>
    </PublicShell>
  );
}
