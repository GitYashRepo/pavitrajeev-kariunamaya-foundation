import { getPublishedStories } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export default async function sitemap() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const staticRoutes = [
    '',
    '/about',
    '/mission',
    '/work',
    '/rescue-stories',
    '/gallery',
    '/videos',
    '/volunteer',
    '/donate',
    '/contact',
    '/privacy-policy',
    '/terms',
  ];

  const stories = await getPublishedStories();

  return [
    ...staticRoutes.map((route) => ({
      url: `${baseUrl}${route}`,
      lastModified: new Date(),
      changeFrequency: route === '' ? 'daily' : 'weekly',
      priority: route === '' ? 1 : 0.8,
    })),
    ...stories.map((story) => ({
      url: `${baseUrl}/rescue-stories/${story.slug}`,
      lastModified: story.updatedAt ? new Date(story.updatedAt) : new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    })),
  ];
}
