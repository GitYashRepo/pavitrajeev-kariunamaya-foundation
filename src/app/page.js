import { PublicShell } from '@/components/layout/PublicShell';
import { HomeClient } from '@/components/public/HomeClient';
import { getHomePageData } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const data = await getHomePageData();

  return (
    <PublicShell siteContent={data.siteContent} overlayHero>
      <HomeClient
        siteContent={data.siteContent}
        workPillars={data.workPillars}
        stories={data.stories}
        videos={data.videos}
        images={data.images}
        categories={data.categories}
        testimonials={data.testimonials}
        heroOverride={data.heroOverride}
        socialShowcase={data.socialShowcase}
      />
    </PublicShell>
  );
}
