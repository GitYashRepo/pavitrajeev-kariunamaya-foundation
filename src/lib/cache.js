import { revalidatePath, revalidateTag } from 'next/cache';

export const CACHE_TAGS = {
  CONTENT: 'site-content',
  WORK: 'work-pillars',
  CATEGORIES: 'categories',
  STORIES: 'stories',
  MEDIA: 'media',
  TESTIMONIALS: 'testimonials',
};

export function invalidatePublicCache(tags = []) {
  try {
    for (const tag of tags) {
      revalidateTag(tag);
    }
    revalidatePath('/', 'layout');
  } catch (err) {
    console.warn('Cache revalidation warning:', err?.message || err);
  }
}
