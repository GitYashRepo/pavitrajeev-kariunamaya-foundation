import { PublicShell } from '@/components/layout/PublicShell';
import { PageHero } from '@/components/public/PageHero';
import { getSiteContent } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Terms & Conditions',
};

export default async function TermsPage() {
  const siteContent = await getSiteContent();
  return (
    <PublicShell siteContent={siteContent}>
      <PageHero eyebrow="Legal & Trust" title="Terms & Conditions" />
      <section className="py-16 sm:py-24">
        <div className="editorial-container max-w-3xl">
          <div className="rounded-3xl border border-cream-400 bg-cream-50 p-8 sm:p-10 shadow-card">
            <p className="whitespace-pre-line text-base leading-relaxed text-charcoal-700">
              {siteContent?.footer?.termsConditions ||
                'By using this website, you agree to use its content and enquiry forms respectfully and accurately.'}
            </p>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
