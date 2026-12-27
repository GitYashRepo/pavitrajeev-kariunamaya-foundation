import { PublicShell } from '@/components/layout/PublicShell';
import { PageHero } from '@/components/public/PageHero';
import { getSiteContent } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Privacy Policy',
};

export default async function PrivacyPolicyPage() {
  const siteContent = await getSiteContent();
  return (
    <PublicShell siteContent={siteContent}>
      <PageHero eyebrow="Legal & Trust" title="Privacy Policy" />
      <section className="py-16 sm:py-24">
        <div className="editorial-container max-w-3xl">
          <div className="rounded-3xl border border-cream-400 bg-cream-50 p-8 sm:p-10 shadow-card">
            <p className="whitespace-pre-line text-base leading-relaxed text-charcoal-700">
              {siteContent?.footer?.privacyPolicy ||
                'We respect the privacy of every supporter, volunteer, and visitor. Information submitted through our forms is used solely by Pavitra Jeev Karunamaya Foundation to coordinate animal welfare support and respond to your enquiry.'}
            </p>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
