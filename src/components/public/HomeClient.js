'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  Facebook,
  HandHeart,
  Heart,
  Instagram,
  Play,
  Quote,
  Share2,
  ShieldCheck,
  Users,
  Youtube,
  PawPrint,
} from 'lucide-react';
import { AnimatedNumber, FadeUp, StaggerGroup, StaggerItem } from '@/components/ui/MotionPrimitives';
import { WorkIcon } from '@/components/ui/WorkIcon';
import { StoryCard } from '@/components/public/StoryCard';
import { VideoGalleryGrid } from '@/components/public/VideoGalleryGrid';
import { PhotoGalleryGrid } from '@/components/public/PhotoGalleryGrid';
import { useToast } from '@/components/ui/ToastProvider';
import { safeUrl } from '@/lib/constants';
import { getYouTubeThumbnailUrl } from '@/lib/youtube';

export function HomeClient({
  siteContent,
  workPillars = [],
  stories = [],
  videos = [],
  images = [],
  categories = [],
  testimonials = [],
  heroOverride = null,
  socialShowcase = [],
}) {
  const { toast } = useToast();
  const vis = siteContent?.sectionVisibility || {};
  const hero = siteContent?.hero || {};
  const about = siteContent?.about || {};
  const social = siteContent?.socialLinks || {};
  const impactStats = siteContent?.impactStats || [];
  const hasAnyVerifiedStat = impactStats.some((s) => String(s.value || '').trim().length > 0);

  // Determine hero background media (admin hero override wins, then siteContent hero, then editorial default)
  const heroMediaType = heroOverride?.mediaType || hero.mediaType || 'image';
  const heroMediaUrl =
    heroOverride?.url || hero.mediaUrl || '/images/mission-sanctuary.jpg';

  const instagramUrl = safeUrl(social.instagram);
  const facebookUrl = safeUrl(social.facebook);
  const youtubeUrl = safeUrl(social.youtube);

  const youtubeVideos = videos.filter((v) => v.sourceType === 'youtube').slice(0, 3);

  async function handleShareMission() {
    const shareData = {
      title: 'Pavitra Jeev Karunamaya Foundation',
      text: 'Every life deserves a second chance. Explore and support Pavitra Jeev Karunamaya Foundation.',
      url: typeof window !== 'undefined' ? window.location.origin : '',
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
      await navigator.clipboard.writeText(shareData.url);
      toast('Website link copied! Thank you for sharing our mission.');
    } catch {
      // User cancelled share dialog
    }
  }

  return (
    <div className="bg-cream-100">
      {/* A. CINEMATIC HERO */}
      <section className="relative flex min-h-[100svh] items-end overflow-hidden bg-forest-900 pb-20 pt-32 sm:items-center sm:pb-24">
        <motion.div
          initial={{ scale: 1.06 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          {heroMediaType === 'video' && heroOverride?.sourceType !== 'youtube' ? (
            <video
              src={heroMediaUrl}
              autoPlay
              loop
              muted
              playsInline
              className="h-full w-full object-cover"
            />
          ) : (
            <img
              src={heroMediaUrl}
              alt="Rescued stray dogs resting peacefully in golden sunlight"
              className="h-full w-full object-cover object-center"
            />
          )}
        </motion.div>

        {/* Warm cinematic scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-forest-900/95 via-forest-900/50 to-charcoal-900/40" />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-900/80 via-forest-900/35 to-transparent" />

        <div className="editorial-container relative z-10">
          <div className="max-w-3xl">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="inline-flex items-center gap-2.5 rounded-full border border-cream-50/25 bg-cream-50/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-cream-100 backdrop-blur-md"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-terracotta-400" />
              {hero.eyebrow || 'Pavitra Jeev Karunamaya Foundation'}
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 font-display text-4xl font-medium leading-[1.04] tracking-tight text-cream-50 sm:text-6xl lg:text-7xl"
            >
              {hero.heading || 'Every Life Deserves a Second Chance.'}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.4 }}
              className="mt-6 max-w-xl text-base leading-relaxed text-cream-100/90 sm:text-lg"
            >
              {hero.description ||
                'We rescue, treat, feed, shelter, and protect stray dogs and vulnerable animals with dignity, veterinary care, and unwavering compassion.'}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.55 }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <Link href={hero.primaryCtaHref || '/donate'} className="btn-accent px-8 py-4 text-sm">
                <Heart className="h-4 w-4 fill-current" />
                {hero.primaryCtaLabel || 'Support Our Mission'}
              </Link>
              <Link href={hero.secondaryCtaHref || '/work'} className="btn-ghost-light px-7 py-4 text-sm">
                {hero.secondaryCtaLabel || 'Explore Our Work'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.a
          href="#about-foundation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.8 }}
          aria-label="Scroll to explore"
          className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-cream-100/75 transition hover:text-cream-50 sm:flex"
        >
          <span>Scroll</span>
          <motion.span
            animate={{ y: [0, 6, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
          >
            <ArrowDown className="h-4 w-4" />
          </motion.span>
        </motion.a>
      </section>

      {/* B. ABOUT THE FOUNDATION */}
      {vis.about !== false && (
        <section id="about-foundation" className="relative overflow-hidden py-20 sm:py-28 bg-paper-grain">
          <div className="editorial-container grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <FadeUp className="lg:col-span-6">
              <div className="relative">
                <div className="overflow-hidden rounded-[2rem] border border-cream-400/70 bg-cream-200 shadow-editorial">
                  <img
                    src={about.imageUrl || '/images/work-rescue.jpg'}
                    alt="Volunteer gently caring for a rescued stray dog"
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover sm:aspect-[5/4]"
                  />
                </div>
                <div className="absolute -bottom-5 -right-2 hidden max-w-[260px] rounded-3xl border border-cream-400 bg-cream-50 p-5 shadow-editorial sm:block lg:-right-6">
                  <p className="font-display text-sm italic leading-relaxed text-forest-800">
                    “Every injured stray we stop for is a promise kept to humanity.”
                  </p>
                  <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-terracotta-600">
                    Pavitra Jeev Ethos
                  </p>
                </div>
              </div>
            </FadeUp>

            <FadeUp delay={0.12} className="lg:col-span-6">
              <p className="eyebrow">
                <PawPrint className="h-3.5 w-3.5" />
                {about.eyebrow || 'Who We Are'}
              </p>
              <h2 className="mt-4 font-display text-3xl font-medium leading-[1.12] tracking-tight text-forest-900 sm:text-5xl">
                {about.heading || 'Built on quiet courage, empathy, and everyday care.'}
              </h2>
              <p className="mt-5 text-base leading-relaxed text-charcoal-600">
                {about.whoWeAre}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-charcoal-500">
                {about.whyStarted}
              </p>

              <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-cream-400/80 bg-cream-50 p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-forest-700">
                    Our Commitment
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal-600">
                    {about.commitment}
                  </p>
                </div>
                <div className="rounded-2xl border border-cream-400/80 bg-cream-50 p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-terracotta-600">
                    Our Approach
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal-600">
                    {about.approach}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/about" className="btn-primary">
                  Our Story
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/mission" className="btn-secondary">
                  Mission &amp; Vision
                </Link>
              </div>
            </FadeUp>
          </div>
        </section>
      )}

      {/* C. OUR IMPACT */}
      {vis.impact !== false && (
        <section className="relative overflow-hidden bg-forest-800 py-20 text-cream-50 sm:py-24">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-terracotta-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-forest-500/25 blur-3xl" />

          <div className="editorial-container relative z-10">
            <FadeUp className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-terracotta-300">
                  Transparency &amp; Reach
                </p>
                <h2 className="mt-2 font-display text-3xl font-medium tracking-tight text-cream-50 sm:text-4xl lg:text-5xl">
                  Our Impact in Action
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-cream-200/80">
                {hasAnyVerifiedStat
                  ? 'Every number below is managed and updated directly by Pavitra Jeev Karunamaya Foundation to reflect real field work.'
                  : 'We believe in radical honesty. Verified rescue, treatment, feeding, and volunteer figures are published here once updated in our foundation dashboard.'}
              </p>
            </FadeUp>

            <StaggerGroup className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {(impactStats.length ? impactStats : []).map((stat) => (
                <StaggerItem
                  key={stat.key}
                  className="rounded-3xl border border-cream-50/15 bg-cream-50/5 p-6 backdrop-blur-sm transition hover:bg-cream-50/10"
                >
                  <p className="font-display text-3xl font-semibold text-cream-50 sm:text-4xl">
                    <AnimatedNumber value={stat.value} suffix={stat.value ? stat.suffix || '+' : ''} />
                  </p>
                  <p className="mt-2 text-sm font-semibold text-terracotta-200">{stat.label}</p>
                  <p className="mt-1 text-xs leading-snug text-cream-200/65">
                    {stat.value ? stat.description : 'Pending verified update'}
                  </p>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>
      )}

      {/* D. OUR WORK */}
      {vis.work !== false && (
        <section className="py-20 sm:py-28">
          <div className="editorial-container">
            <FadeUp className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="eyebrow">What We Do</p>
                <h2 className="mt-3 font-display text-3xl font-medium tracking-tight text-forest-900 sm:text-5xl">
                  A complete circle of care for street animals.
                </h2>
              </div>
              <Link href="/work" className="btn-secondary shrink-0 self-start md:self-auto">
                Explore All Programs
                <ArrowRight className="h-4 w-4" />
              </Link>
            </FadeUp>

            <StaggerGroup className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {workPillars.map((pillar) => (
                <StaggerItem key={pillar.slug || pillar._id}>
                  <Link
                    href={`/work#${pillar.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-3xl border border-cream-400/70 bg-cream-50 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-editorial"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-cream-200">
                      <img
                        src={pillar.imageUrl || '/images/work-rescue.jpg'}
                        alt={pillar.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute left-4 top-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-cream-50/90 text-forest-800 shadow-soft backdrop-blur">
                        <WorkIcon name={pillar.iconKey} className="h-5 w-5" />
                      </div>
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="font-display text-xl font-medium text-forest-900 group-hover:text-forest-700">
                        {pillar.title}
                      </h3>
                      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-charcoal-600">
                        {pillar.shortDescription}
                      </p>
                      <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-terracotta-600">
                        Learn More
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>
      )}

      {/* E. FEATURED RESCUE STORIES */}
      {vis.stories !== false && (
        <section className="border-y border-cream-400/60 bg-cream-200/55 py-20 sm:py-28">
          <div className="editorial-container">
            <FadeUp className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="eyebrow">Real Lives, Real Healing</p>
                <h2 className="mt-3 font-display text-3xl font-medium tracking-tight text-forest-900 sm:text-5xl">
                  Featured Rescue Stories
                </h2>
              </div>
              <Link href="/rescue-stories" className="btn-secondary shrink-0 self-start md:self-auto">
                All Rescue Stories
                <ArrowRight className="h-4 w-4" />
              </Link>
            </FadeUp>

            {stories.length === 0 ? (
              <div className="mt-12 rounded-3xl border border-dashed border-cream-500/80 bg-cream-50 px-6 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-50 text-forest-700">
                  <Heart className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-2xl font-medium text-forest-900">
                  Rescue stories will be published here soon
                </h3>
                <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-charcoal-500">
                  We only share authentic, documented rescue cases—complete with treatment notes and recovery progress. Once published via the admin dashboard, every dog’s journey appears right here.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link href="/contact?tab=rescue" className="btn-primary">
                    Report an Injured Animal
                  </Link>
                  <Link href="/volunteer" className="btn-secondary">
                    Join Our Rescue Team
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {stories.slice(0, 6).map((story) => (
                  <StoryCard key={story._id || story.slug} story={story} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* F. RESCUE & AWARENESS VIDEOS */}
      {vis.videos !== false && (
        <section className="py-20 sm:py-28">
          <div className="editorial-container">
            <FadeUp className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="eyebrow">Witness Our Work</p>
                <h2 className="mt-3 font-display text-3xl font-medium tracking-tight text-forest-900 sm:text-5xl">
                  Rescue &amp; Awareness Videos
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-charcoal-600 sm:text-base">
                  From urgent rescues and surgeries to joyful recoveries and feeding drives—every video reflects authentic care on the ground.
                </p>
              </div>
              <Link href="/videos" className="btn-secondary shrink-0 self-start md:self-auto">
                Watch All Videos
                <ArrowRight className="h-4 w-4" />
              </Link>
            </FadeUp>

            <div className="mt-12">
              <VideoGalleryGrid videos={videos} categories={categories} compact />
            </div>
          </div>
        </section>
      )}

      {/* G. PHOTO GALLERY */}
      {vis.gallery !== false && (
        <section className="border-t border-cream-400/60 bg-cream-200/40 py-20 sm:py-28">
          <div className="editorial-container">
            <FadeUp className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="eyebrow">Captured Moments</p>
                <h2 className="mt-3 font-display text-3xl font-medium tracking-tight text-forest-900 sm:text-5xl">
                  Photo Gallery
                </h2>
              </div>
              <Link href="/gallery" className="btn-secondary shrink-0 self-start md:self-auto">
                Open Full Gallery
                <ArrowRight className="h-4 w-4" />
              </Link>
            </FadeUp>

            <div className="mt-10">
              <PhotoGalleryGrid images={images} categories={categories} compact />
            </div>
          </div>
        </section>
      )}

      {/* H. SUPPORT OUR MISSION */}
      {vis.support !== false && (
        <section className="relative overflow-hidden bg-forest-900 py-20 text-cream-50 sm:py-28">
          <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-terracotta-500/15 blur-3xl" />
          <div className="editorial-container relative z-10">
            <FadeUp className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-terracotta-300">
                Be Part of the Second Chance
              </p>
              <h2 className="mt-3 font-display text-3xl font-medium tracking-tight text-cream-50 sm:text-5xl">
                How You Can Support Our Mission
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-cream-200/80 sm:text-base">
                Whether you give funds, time, medical sponsorship, or simply share our work—every act of compassion reaches an animal who needs it.
              </p>
            </FadeUp>

            <StaggerGroup className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <StaggerItem>
                <Link
                  href="/donate"
                  className="group flex h-full flex-col rounded-3xl border border-cream-50/15 bg-cream-50/5 p-7 backdrop-blur-sm transition hover:-translate-y-1 hover:border-terracotta-400/60 hover:bg-cream-50/10"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-terracotta-500 text-cream-50">
                    <Heart className="h-5 w-5 fill-current" />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-medium text-cream-50">Donate Now</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-cream-200/75">
                    Help fund emergency rescues, medicines, surgeries, and nourishing meals.
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-terracotta-300">
                    Support Care <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              </StaggerItem>

              <StaggerItem>
                <Link
                  href="/volunteer"
                  className="group flex h-full flex-col rounded-3xl border border-cream-50/15 bg-cream-50/5 p-7 backdrop-blur-sm transition hover:-translate-y-1 hover:border-forest-300/60 hover:bg-cream-50/10"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-600 text-cream-50">
                    <Users className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-medium text-cream-50">Become a Volunteer</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-cream-200/75">
                    Join field rescues, daily feeding routes, foster care, or awareness events.
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-forest-200">
                    Join Us <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              </StaggerItem>

              <StaggerItem>
                <Link
                  href="/donate#sponsor"
                  className="group flex h-full flex-col rounded-3xl border border-cream-50/15 bg-cream-50/5 p-7 backdrop-blur-sm transition hover:-translate-y-1 hover:border-terracotta-400/60 hover:bg-cream-50/10"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cream-100 text-forest-800">
                    <HandHeart className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-medium text-cream-50">Sponsor an Animal</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-cream-200/75">
                    Stand beside a recovering dog’s ongoing shelter, diet, and veterinary care.
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cream-200">
                    Learn How <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              </StaggerItem>

              <StaggerItem>
                <button
                  type="button"
                  onClick={handleShareMission}
                  className="group flex h-full w-full flex-col rounded-3xl border border-cream-50/15 bg-cream-50/5 p-7 text-left backdrop-blur-sm transition hover:-translate-y-1 hover:border-cream-50/40 hover:bg-cream-50/10"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cream-50/15 text-cream-50">
                    <Share2 className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-medium text-cream-50">Share Our Mission</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-cream-200/75">
                    Amplify rescue appeals and kindness campaigns with friends and family.
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-cream-200">
                    Share Link <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              </StaggerItem>
            </StaggerGroup>
          </div>
        </section>
      )}

      {/* I. TESTIMONIALS & SUPPORTERS */}
      {vis.testimonials !== false && (
        <section className="py-20 sm:py-28">
          <div className="editorial-container">
            <FadeUp className="mx-auto max-w-2xl text-center">
              <p className="eyebrow justify-center">Community Voices</p>
              <h2 className="mt-3 font-display text-3xl font-medium tracking-tight text-forest-900 sm:text-5xl">
                Supporters &amp; Volunteers
              </h2>
            </FadeUp>

            {testimonials.length === 0 ? (
              <div className="mx-auto mt-10 max-w-2xl rounded-3xl border border-dashed border-cream-500/80 bg-cream-50 p-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-50 text-forest-700">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <p className="mt-4 font-display text-xl font-medium text-forest-900">
                  Genuine reflections coming soon
                </p>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-500">
                  We never publish fabricated quotes. Verified words from volunteers, feeders, and community members who have witnessed our work are added through the admin dashboard.
                </p>
                <Link href="/contact" className="btn-secondary mt-6">
                  Share Your Experience
                </Link>
              </div>
            ) : (
              <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {testimonials.map((t) => (
                  <FadeUp
                    key={t._id}
                    className="flex h-full flex-col rounded-3xl border border-cream-400/70 bg-cream-50 p-7 shadow-card"
                  >
                    <Quote className="h-7 w-7 text-terracotta-400/80" />
                    <p className="mt-4 flex-1 font-display text-lg font-normal leading-relaxed text-forest-900 italic">
                      “{t.quote}”
                    </p>
                    <div className="mt-6 flex items-center gap-3 border-t border-cream-300 pt-4">
                      {t.photoUrl ? (
                        <img
                          src={t.photoUrl}
                          alt={t.authorName}
                          className="h-11 w-11 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-forest-700 font-display text-sm font-semibold text-cream-50">
                          {t.authorName?.charAt(0) || 'S'}
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-semibold text-forest-900">{t.authorName}</p>
                        <p className="text-xs text-charcoal-500">
                          {[t.role, t.location].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                    </div>
                  </FadeUp>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* J. SOCIAL MEDIA INTEGRATION */}
      {vis.social !== false && (
        <section className="border-t border-cream-400/60 bg-cream-200/50 py-20 sm:py-24">
          <div className="editorial-container">
            <FadeUp className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="eyebrow">Follow Our Daily Journey</p>
                <h2 className="mt-3 font-display text-3xl font-medium tracking-tight text-forest-900 sm:text-4xl">
                  Connect With Us Online
                </h2>
              </div>
              <div className="flex flex-wrap gap-3">
                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary py-2.5"
                  >
                    <Instagram className="h-4 w-4 text-terracotta-600" />
                    Instagram
                  </a>
                )}
                {facebookUrl && (
                  <a
                    href={facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary py-2.5"
                  >
                    <Facebook className="h-4 w-4 text-forest-700" />
                    Facebook
                  </a>
                )}
                {youtubeUrl && (
                  <a
                    href={youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary py-2.5"
                  >
                    <Youtube className="h-4 w-4 text-red-600" />
                    YouTube
                  </a>
                )}
              </div>
            </FadeUp>

            {/* Instagram-style grid */}
            {socialShowcase.length > 0 && (
              <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {socialShowcase.slice(0, 6).map((item) => {
                  const isVid = item.mediaType === 'video';
                  const thumb =
                    isVid
                      ? item.thumbnailUrl ||
                        (item.sourceType === 'youtube' ? getYouTubeThumbnailUrl(item.publicId || item.url) : '')
                      : item.url;
                  const target = isVid ? '/videos' : '/gallery';
                  return (
                    <Link
                      key={item._id || item.url}
                      href={target}
                      className="group relative aspect-square overflow-hidden rounded-2xl bg-cream-300"
                    >
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={item.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-forest-800 text-cream-50">
                          <Play className="h-6 w-6" />
                        </div>
                      )}
                      {isVid && (
                        <span className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-charcoal-900/70 text-cream-50">
                          <Play className="h-3.5 w-3.5 fill-current" />
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            )}

            {/* YouTube Video Showcase strip */}
            {youtubeVideos.length > 0 && (
              <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
                {youtubeVideos.map((vid) => (
                  <Link
                    key={vid._id}
                    href="/videos"
                    className="group flex items-center gap-4 rounded-2xl border border-cream-400 bg-cream-50 p-3 shadow-soft transition hover:-translate-y-0.5"
                  >
                    <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-charcoal-900">
                      <img
                        src={vid.thumbnailUrl || getYouTubeThumbnailUrl(vid.publicId || vid.url)}
                        alt={vid.title}
                        className="h-full w-full object-cover opacity-90 group-hover:opacity-100"
                      />
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-red-600 text-white shadow">
                          <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                        </span>
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-red-600">
                        YouTube
                      </p>
                      <p className="mt-0.5 line-clamp-2 font-display text-sm font-medium text-forest-900">
                        {vid.title}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {!instagramUrl && !facebookUrl && !youtubeUrl && socialShowcase.length === 0 && (
              <div className="mt-8 rounded-3xl border border-dashed border-cream-500/80 bg-cream-50/70 p-8 text-center">
                <p className="text-sm text-charcoal-600">
                  Official Instagram, Facebook, and YouTube links can be connected in the{' '}
                  <span className="font-semibold text-forest-800">Admin Dashboard → Social Media</span>{' '}
                  panel and will update automatically across the entire site.
                </p>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
