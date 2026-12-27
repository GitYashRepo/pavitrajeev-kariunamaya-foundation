import { PublicShell } from '@/components/layout/PublicShell';
import { PageHero } from '@/components/public/PageHero';
import { DonateClient } from '@/components/public/DonateClient';
import { getSiteContent } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Donate / Support Us',
  description:
    'Support emergency dog rescues, veterinary treatments, surgeries, daily feeding drives, and shelter care at Pavitra Jeev Karunamaya Foundation.',
};

export default async function DonatePage() {
  const siteContent = await getSiteContent();
  const donationInfo = siteContent?.donationInfo || {};

  return (
    <PublicShell siteContent={siteContent}>
      <PageHero
        eyebrow="Support Our Mission"
        title={donationInfo.heading || 'Help Us Heal, Feed & Protect More Lives'}
        description={donationInfo.description}
        imageUrl="/images/work-rehab.jpg"
      />

      <section className="py-16 sm:py-24">
        <div className="editorial-container">
          <DonateClient donationInfo={donationInfo} />
        </div>
      </section>
    </PublicShell>
  );
}
