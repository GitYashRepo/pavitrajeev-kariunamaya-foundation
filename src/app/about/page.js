import Link from 'next/link';
import { ArrowRight, Heart, ShieldCheck, Users } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { PageHero } from '@/components/public/PageHero';
import { FadeUp } from '@/components/ui/MotionPrimitives';
import { getSiteContent } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'About Us',
  description:
    'Learn who we are, why Pavitra Jeev Karunamaya Foundation started, and our compassionate approach to rescuing and rehabilitating stray animals.',
};

export default async function AboutPage() {
  const siteContent = await getSiteContent();
  const about = siteContent?.about || {};

  return (
    <PublicShell siteContent={siteContent}>
      <PageHero
        eyebrow={about.eyebrow || 'About Us'}
        title="Pavitra Jeev Karunamaya Foundation"
        description={about.heading || 'Built on quiet courage, empathy, and everyday care.'}
        imageUrl={about.imageUrl || '/images/work-rescue.jpg'}
      />

      <section className="py-20 sm:py-28">
        <div className="editorial-container grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <FadeUp className="lg:col-span-6">
            <div className="overflow-hidden rounded-[2rem] border border-cream-400 shadow-editorial">
              <img
                src={about.imageUrl || '/images/work-rescue.jpg'}
                alt="Compassionate stray dog rescue care"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </FadeUp>

          <FadeUp delay={0.1} className="space-y-6 lg:col-span-6">
            <div>
              <p className="eyebrow">Who We Are</p>
              <p className="mt-3 text-base leading-relaxed text-charcoal-700">{about.whoWeAre}</p>
            </div>
            <div>
              <p className="eyebrow">Why We Started</p>
              <p className="mt-3 text-base leading-relaxed text-charcoal-700">{about.whyStarted}</p>
            </div>
          </FadeUp>
        </div>
      </section>

      <section className="border-y border-cream-400/60 bg-cream-200/50 py-20">
        <div className="editorial-container grid grid-cols-1 gap-6 md:grid-cols-3">
          <FadeUp className="card-editorial p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-700 text-cream-50">
              <Heart className="h-5 w-5" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-medium text-forest-900">Our Commitment</h2>
            <p className="mt-3 text-sm leading-relaxed text-charcoal-600">{about.commitment}</p>
          </FadeUp>

          <FadeUp delay={0.08} className="card-editorial p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-terracotta-500 text-cream-50">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-medium text-forest-900">Our Approach</h2>
            <p className="mt-3 text-sm leading-relaxed text-charcoal-600">{about.approach}</p>
          </FadeUp>

          <FadeUp delay={0.16} className="card-editorial p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cream-300 text-forest-800">
              <Users className="h-5 w-5" />
            </div>
            <h2 className="mt-5 font-display text-2xl font-medium text-forest-900">Community-Driven</h2>
            <p className="mt-3 text-sm leading-relaxed text-charcoal-600">
              We stand alongside neighborhood feeders, caring citizens, and compassionate veterinarians to create safe, lasting change for street animals.
            </p>
          </FadeUp>
        </div>
      </section>

      <section className="py-20 text-center">
        <div className="editorial-container max-w-2xl">
          <h2 className="font-display text-3xl font-medium text-forest-900 sm:text-4xl">
            Walk beside us in creating a kinder world.
          </h2>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/mission" className="btn-primary">
              Mission &amp; Vision
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/volunteer" className="btn-secondary">
              Become a Volunteer
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
