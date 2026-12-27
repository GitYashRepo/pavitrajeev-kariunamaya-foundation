import Link from 'next/link';
import { ArrowRight, Compass, Eye, Sparkles } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { PageHero } from '@/components/public/PageHero';
import { FadeUp } from '@/components/ui/MotionPrimitives';
import { getSiteContent } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Our Mission & Vision',
  description:
    'Discover the mission, vision, and guiding values behind Pavitra Jeev Karunamaya Foundation.',
};

export default async function MissionPage() {
  const siteContent = await getSiteContent();
  const mv = siteContent?.missionVision || {};
  const values = mv.values || [];

  return (
    <PublicShell siteContent={siteContent}>
      <PageHero
        eyebrow="Purpose & Direction"
        title="Our Mission & Vision"
        description="Guided by empathy, transparency, and respect for every living being."
        imageUrl={mv.bannerImageUrl || '/images/work-rehab.jpg'}
      />

      <section className="py-20 sm:py-28">
        <div className="editorial-container grid grid-cols-1 gap-8 lg:grid-cols-2">
          <FadeUp className="rounded-[2rem] border border-cream-400 bg-forest-800 p-10 text-cream-50 shadow-editorial">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-terracotta-500 text-cream-50">
              <Compass className="h-6 w-6" />
            </div>
            <h2 className="mt-6 font-display text-3xl font-medium text-cream-50">
              {mv.missionHeading || 'Our Mission'}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-cream-100/90">{mv.mission}</p>
          </FadeUp>

          <FadeUp delay={0.1} className="rounded-[2rem] border border-cream-400 bg-cream-50 p-10 shadow-editorial">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-700 text-cream-50">
              <Eye className="h-6 w-6" />
            </div>
            <h2 className="mt-6 font-display text-3xl font-medium text-forest-900">
              {mv.visionHeading || 'Our Vision'}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-charcoal-700">{mv.vision}</p>
          </FadeUp>
        </div>
      </section>

      {values.length > 0 && (
        <section className="border-t border-cream-400/60 bg-cream-200/50 py-20 sm:py-24">
          <div className="editorial-container">
            <FadeUp className="max-w-xl">
              <p className="eyebrow">What Guides Every Action</p>
              <h2 className="mt-3 font-display text-3xl font-medium text-forest-900 sm:text-4xl">
                Our Core Values
              </h2>
            </FadeUp>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {values.map((val, idx) => (
                <FadeUp key={val.title || idx} delay={idx * 0.06} className="card-editorial p-7">
                  <Sparkles className="h-5 w-5 text-terracotta-500" />
                  <h3 className="mt-4 font-display text-xl font-medium text-forest-900">
                    {val.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal-600">
                    {val.description}
                  </p>
                </FadeUp>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="py-20">
        <div className="editorial-container flex flex-col items-center gap-6 text-center">
          <h2 className="max-w-xl font-display text-3xl font-medium text-forest-900 sm:text-4xl">
            See how our mission comes alive in the streets every day.
          </h2>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/work" className="btn-primary">
              Explore Our Work <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/donate" className="btn-accent">
              Support Our Mission
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
