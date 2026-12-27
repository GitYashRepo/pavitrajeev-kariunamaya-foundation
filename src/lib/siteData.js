import { unstable_cache } from 'next/cache';
import { connectDB } from '@/lib/db';
import { CACHE_TAGS } from '@/lib/cache';
import { DEFAULT_GALLERY_CATEGORIES, DEFAULT_WORK_PILLARS } from '@/lib/constants';
import SiteContent from '@/models/SiteContent';
import WorkPillar from '@/models/WorkPillar';
import RescueStory from '@/models/RescueStory';
import MediaItem from '@/models/MediaItem';
import GalleryCategory from '@/models/GalleryCategory';
import Testimonial from '@/models/Testimonial';

const CACHE_TTL_SECONDS = 120;

const DEFAULT_SITE_CONTENT = {
  organizationName: 'Pavitra Jeev Karunamaya Foundation',
  tagline: 'Compassion in Action for Every Stray Life',
  hero: {
    eyebrow: 'Pavitra Jeev Karunamaya Foundation',
    heading: 'Every Life Deserves a Second Chance.',
    description:
      'We rescue, treat, feed, shelter, and protect stray dogs and vulnerable animals with dignity, veterinary care, and unwavering compassion.',
    primaryCtaLabel: 'Support Our Mission',
    primaryCtaHref: '/donate',
    secondaryCtaLabel: 'Explore Our Work',
    secondaryCtaHref: '/work',
    mediaType: 'image',
    mediaUrl: '/images/mission-sanctuary.jpg',
  },
  about: {
    eyebrow: 'Who We Are',
    heading: 'Built on quiet courage, empathy, and everyday care.',
    whoWeAre:
      'Pavitra Jeev Karunamaya Foundation is a dedicated animal welfare organisation focused on rescuing injured street dogs, providing urgent medical care, offering daily nourishment, and nurturing peaceful coexistence between communities and animals.',
    whyStarted:
      'The foundation began from a simple refusal to look away when an injured stray needed help.',
    commitment:
      'We are committed to transparent animal care, responsible veterinary treatment, humane handling, and treating every rescued life with genuine respect.',
    approach:
      'Our circle of care connects emergency field rescue, timely medical intervention, clean recovery shelter, nutritious feeding drives, preventive vaccination, and community awareness.',
    imageUrl: '/images/work-rescue.jpg',
  },
  missionVision: {
    missionHeading: 'Our Mission',
    mission:
      'To rescue distressed and injured stray animals, provide timely medical treatment and rehabilitation, ensure regular feeding and vaccination, and empower communities to coexist with kindness.',
    visionHeading: 'Our Vision',
    vision:
      'A compassionate society where no stray animal is left in pain, hunger, or neglect.',
    bannerImageUrl: '/images/work-rehab.jpg',
    values: [],
  },
  impactStats: [],
  contact: {
    email: '',
    phone: '',
    rescueHelpline: '',
    address: '',
    city: '',
    state: '',
    operatingHours: 'Emergency rescue coordination as volunteers are available',
    mapEmbedUrl: '',
  },
  socialLinks: { instagram: '', facebook: '', youtube: '', whatsapp: '' },
  donationInfo: {
    heading: 'Help Us Heal, Feed & Protect More Lives',
    description:
      'Every contribution supports emergency rescues, veterinary medicines, surgeries, nutritious street dog meals, and safe recovery care.',
    upiId: '',
    accountName: 'Pavitra Jeev Karunamaya Foundation',
    bankName: '',
    accountNumber: '',
    ifscCode: '',
    branch: '',
    qrImageUrl: '',
    taxNote: '',
    tiers: [],
  },
  footer: {
    description:
      'Pavitra Jeev Karunamaya Foundation is dedicated to rescuing, treating, feeding, sheltering, and protecting stray dogs and vulnerable animals with compassion and transparency.',
    copyright: '© 2026 Pavitra Jeev Karunamaya Foundation. All rights reserved.',
    registrationNote: '',
    privacyPolicy: '',
    termsConditions: '',
  },
  sectionVisibility: {
    about: true,
    impact: true,
    work: true,
    stories: true,
    videos: true,
    gallery: true,
    support: true,
    testimonials: true,
    social: true,
  },
};

function serialize(doc) {
  if (!doc) return null;
  return JSON.parse(JSON.stringify(doc));
}

// Run one-time base seeding once per server instance instead of on every page load
async function ensureSeededOnce() {
  if (global.__pjkfBaseSeeded) return;
  if (!global.__pjkfSeedPromise) {
    global.__pjkfSeedPromise = (async () => {
      await connectDB();
      const [contentExists, workCount, catCount] = await Promise.all([
        SiteContent.exists({ singletonKey: 'main' }),
        WorkPillar.countDocuments(),
        GalleryCategory.countDocuments(),
      ]);

      const tasks = [];
      if (!contentExists) tasks.push(SiteContent.create({ singletonKey: 'main' }));
      if (workCount === 0) tasks.push(WorkPillar.insertMany(DEFAULT_WORK_PILLARS));
      if (catCount === 0) tasks.push(GalleryCategory.insertMany(DEFAULT_GALLERY_CATEGORIES));
      if (tasks.length) await Promise.all(tasks);

      global.__pjkfBaseSeeded = true;
    })().catch((err) => {
      global.__pjkfSeedPromise = null;
      throw err;
    });
  }
  await global.__pjkfSeedPromise;
}

export async function ensureBaseConfig() {
  await connectDB();
  await ensureSeededOnce();
  let content = await SiteContent.findOne({ singletonKey: 'main' }).lean();
  if (!content) {
    const created = await SiteContent.create({ singletonKey: 'main' });
    content = created.toObject();
  }
  return content;
}

const fetchCachedSiteContent = unstable_cache(
  async () => {
    const content = await ensureBaseConfig();
    return serialize(content);
  },
  ['pjkf-site-content'],
  { revalidate: CACHE_TTL_SECONDS, tags: [CACHE_TAGS.CONTENT] }
);

const fetchCachedWorkPillars = unstable_cache(
  async () => {
    await connectDB();
    await ensureSeededOnce();
    const pillars = await WorkPillar.find({ isPublished: true }).sort({ order: 1, createdAt: 1 }).lean();
    return serialize(pillars);
  },
  ['pjkf-work-pillars'],
  { revalidate: CACHE_TTL_SECONDS, tags: [CACHE_TAGS.WORK] }
);

const fetchCachedCategories = unstable_cache(
  async (mediaTypeScope = 'all') => {
    await connectDB();
    await ensureSeededOnce();
    const query = { isActive: true };
    if (mediaTypeScope === 'image' || mediaTypeScope === 'video') {
      query.mediaTypeScope = { $in: ['all', mediaTypeScope] };
    }
    const categories = await GalleryCategory.find(query).sort({ order: 1, name: 1 }).lean();
    return serialize(categories);
  },
  ['pjkf-categories'],
  { revalidate: CACHE_TTL_SECONDS, tags: [CACHE_TAGS.CATEGORIES] }
);

const fetchCachedStories = unstable_cache(
  async (featuredOnly = false, limit = 0) => {
    await connectDB();
    const query = { isPublished: true };
    if (featuredOnly) query.isFeatured = true;
    let q = RescueStory.find(query).sort({ isFeatured: -1, order: 1, createdAt: -1 });
    if (limit > 0) q = q.limit(limit);
    const docs = await q.lean();
    return serialize(docs);
  },
  ['pjkf-stories'],
  { revalidate: CACHE_TTL_SECONDS, tags: [CACHE_TAGS.STORIES] }
);

const fetchCachedStoryBySlug = unstable_cache(
  async (slug) => {
    await connectDB();
    const doc = await RescueStory.findOne({ slug, isPublished: true }).lean();
    return serialize(doc);
  },
  ['pjkf-story-by-slug'],
  { revalidate: CACHE_TTL_SECONDS, tags: [CACHE_TAGS.STORIES] }
);

const fetchCachedMedia = unstable_cache(
  async (mediaType = '', category = '', websiteSection = '', limit = 0) => {
    await connectDB();
    const query = { isPublished: true };
    if (mediaType) query.mediaType = mediaType;
    if (category && category !== 'all') query.category = category;
    if (websiteSection) query.websiteSection = websiteSection;
    let q = MediaItem.find(query).sort({ isFeatured: -1, order: 1, createdAt: -1 });
    if (limit > 0) q = q.limit(limit);
    const docs = await q.lean();
    return serialize(docs);
  },
  ['pjkf-media'],
  { revalidate: CACHE_TTL_SECONDS, tags: [CACHE_TAGS.MEDIA] }
);

const fetchCachedTestimonials = unstable_cache(
  async (limit = 0) => {
    await connectDB();
    let q = Testimonial.find({ isPublished: true }).sort({ order: 1, createdAt: -1 });
    if (limit > 0) q = q.limit(limit);
    const docs = await q.lean();
    return serialize(docs);
  },
  ['pjkf-testimonials'],
  { revalidate: CACHE_TTL_SECONDS, tags: [CACHE_TAGS.TESTIMONIALS] }
);

export async function getSiteContent() {
  try {
    return await fetchCachedSiteContent();
  } catch (err) {
    console.warn('DB unavailable, returning default empty-safe content:', err?.message);
    return DEFAULT_SITE_CONTENT;
  }
}

export async function getPublishedWorkPillars() {
  try {
    return await fetchCachedWorkPillars();
  } catch {
    return DEFAULT_WORK_PILLARS;
  }
}

export async function getPublishedCategories(mediaTypeScope) {
  try {
    return await fetchCachedCategories(mediaTypeScope || 'all');
  } catch {
    return [];
  }
}

export async function getPublishedStories({ featuredOnly = false, limit = 0 } = {}) {
  try {
    return await fetchCachedStories(Boolean(featuredOnly), Number(limit) || 0);
  } catch {
    return [];
  }
}

export async function getStoryBySlug(slug) {
  try {
    return await fetchCachedStoryBySlug(slug);
  } catch {
    return null;
  }
}

export async function getPublishedMedia({ mediaType, category, websiteSection, limit = 0 } = {}) {
  try {
    return await fetchCachedMedia(
      mediaType || '',
      category || '',
      websiteSection || '',
      Number(limit) || 0
    );
  } catch {
    return [];
  }
}

export async function getPublishedTestimonials({ limit = 0 } = {}) {
  try {
    return await fetchCachedTestimonials(Number(limit) || 0);
  } catch {
    return [];
  }
}

export async function getHomePageData() {
  const [siteContent, workPillars, featuredStories, allStories, videos, images, categories, testimonials] =
    await Promise.all([
      getSiteContent(),
      getPublishedWorkPillars(),
      getPublishedStories({ featuredOnly: true, limit: 6 }),
      getPublishedStories({ limit: 6 }),
      getPublishedMedia({ mediaType: 'video', limit: 12 }),
      getPublishedMedia({ mediaType: 'image', limit: 24 }),
      getPublishedCategories(),
      getPublishedTestimonials({ limit: 6 }),
    ]);

  const storiesToShow = featuredStories.length > 0 ? featuredStories : allStories;
  const heroOverrideImage = images.find((m) => m.websiteSection === 'hero');
  const heroOverrideVideo = videos.find((m) => m.websiteSection === 'hero');
  const socialShowcase = [
    ...images.filter((m) => m.websiteSection === 'social_showcase'),
    ...videos.filter((m) => m.websiteSection === 'social_showcase'),
  ].slice(0, 8);

  return {
    siteContent,
    workPillars,
    stories: storiesToShow,
    videos,
    images,
    categories,
    testimonials,
    heroOverride: heroOverrideVideo || heroOverrideImage || null,
    socialShowcase: socialShowcase.length > 0 ? socialShowcase : images.slice(0, 6),
  };
}
