import { Suspense } from 'react';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { PageHero } from '@/components/public/PageHero';
import { ContactTabs } from '@/components/public/ContactTabs';
import { FadeUp } from '@/components/ui/MotionPrimitives';
import { getSiteContent } from '@/lib/siteData';

export const revalidate = 120;

export const metadata = {
  title: 'Contact Us',
  description:
    'Contact Pavitra Jeev Karunamaya Foundation or submit an emergency stray animal rescue request.',
};

export default async function ContactPage() {
  const siteContent = await getSiteContent();
  const contact = siteContent?.contact || {};

  return (
    <PublicShell siteContent={siteContent}>
      <PageHero
        eyebrow="Get in Touch"
        title="Contact Us"
        description="Reach our team for general enquiries, collaborations, awareness events, or to report an injured stray animal needing care."
        imageUrl="/images/work-vaccination.jpg"
      />

      <section className="py-16 sm:py-24">
        <div className="editorial-container grid grid-cols-1 gap-12 lg:grid-cols-12">
          <FadeUp className="space-y-5 lg:col-span-5">
            <h2 className="font-display text-3xl font-medium text-forest-900">
              Foundation Contact Details
            </h2>
            <p className="text-sm leading-relaxed text-charcoal-600">
              Use the form to contact us anytime, or switch to the Rescue Request tab to share location details for an animal in distress.
            </p>

            <div className="space-y-4 pt-2">
              {contact.rescueHelpline && (
                <div className="flex gap-4 rounded-2xl border border-terracotta-200 bg-terracotta-50 p-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-terracotta-500 text-cream-50">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-terracotta-700">
                      Rescue Helpline
                    </p>
                    <a
                      href={`tel:${contact.rescueHelpline}`}
                      className="mt-1 block font-display text-xl font-semibold text-forest-900 hover:underline"
                    >
                      {contact.rescueHelpline}
                    </a>
                  </div>
                </div>
              )}

              {contact.phone && contact.phone !== contact.rescueHelpline && (
                <div className="flex gap-4 rounded-2xl border border-cream-400 bg-cream-50 p-5">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-forest-700" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">Phone</p>
                    <a href={`tel:${contact.phone}`} className="mt-0.5 block font-medium text-forest-900 hover:underline">
                      {contact.phone}
                    </a>
                  </div>
                </div>
              )}

              {contact.email && (
                <div className="flex gap-4 rounded-2xl border border-cream-400 bg-cream-50 p-5">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-forest-700" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">Email</p>
                    <a href={`mailto:${contact.email}`} className="mt-0.5 block break-all font-medium text-forest-900 hover:underline">
                      {contact.email}
                    </a>
                  </div>
                </div>
              )}

              {(contact.address || contact.city || contact.state) && (
                <div className="flex gap-4 rounded-2xl border border-cream-400 bg-cream-50 p-5">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-forest-700" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">Address</p>
                    <p className="mt-0.5 text-sm text-charcoal-700">
                      {[contact.address, contact.city, contact.state].filter(Boolean).join(', ')}
                    </p>
                  </div>
                </div>
              )}

              {contact.operatingHours && (
                <div className="flex gap-4 rounded-2xl border border-cream-400 bg-cream-50 p-5">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-forest-700" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">Hours</p>
                    <p className="mt-0.5 text-sm text-charcoal-700">{contact.operatingHours}</p>
                  </div>
                </div>
              )}
            </div>
          </FadeUp>

          <FadeUp delay={0.1} className="lg:col-span-7">
            <Suspense fallback={<div className="h-96 rounded-[2rem] border border-cream-400 bg-cream-50 animate-pulse" />}>
              <ContactTabs />
            </Suspense>
          </FadeUp>
        </div>
      </section>
    </PublicShell>
  );
}
