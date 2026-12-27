import { Heart, ShieldCheck, Stethoscope, Utensils, Users } from 'lucide-react';
import { PublicShell } from '@/components/layout/PublicShell';
import { PageHero } from '@/components/public/PageHero';
import { EnquiryForm } from '@/components/public/EnquiryForm';
import { FadeUp } from '@/components/ui/MotionPrimitives';
import { getSiteContent } from '@/lib/siteData';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Become a Volunteer',
  description:
    'Join Pavitra Jeev Karunamaya Foundation as a volunteer in field rescue, feeding drives, foster care, medical assistance, or awareness campaigns.',
};

const ROLES = [
  { icon: ShieldCheck, title: 'Field Rescue Support', desc: 'Assist safely with locating, comforting, and transporting injured strays.' },
  { icon: Utensils, title: 'Feeding Drive Team', desc: 'Help prepare or distribute scheduled wholesome meals and fresh water.' },
  { icon: Stethoscope, title: 'Medical & Foster Care', desc: 'Offer quiet temporary recovery care or coordinate clinic checkups.' },
  { icon: Users, title: 'Awareness & Storytelling', desc: 'Capture photos, videos, organize neighborhood talks, and spread empathy.' },
];

export default async function VolunteerPage() {
  const siteContent = await getSiteContent();

  return (
    <PublicShell siteContent={siteContent}>
      <PageHero
        eyebrow="Give Your Time & Heart"
        title="Become a Volunteer"
        description="Every compassionate pair of hands helps us rescue faster, feed more reliably, and nurture kinder neighborhoods."
        imageUrl="/images/work-awareness.jpg"
      />

      <section className="py-20 sm:py-24">
        <div className="editorial-container grid grid-cols-1 gap-12 lg:grid-cols-12">
          <FadeUp className="space-y-6 lg:col-span-5">
            <p className="eyebrow">How You Can Help</p>
            <h2 className="font-display text-3xl font-medium text-forest-900 sm:text-4xl">
              There is a meaningful role for everyone.
            </h2>
            <p className="text-sm leading-relaxed text-charcoal-600">
              Whether you have two hours on weekends or can step in during emergencies, we will match you with safe, guided ways to help.
            </p>

            <div className="space-y-4 pt-2">
              {ROLES.map((r) => (
                <div
                  key={r.title}
                  className="flex gap-4 rounded-2xl border border-cream-400 bg-cream-50 p-4"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-700 text-cream-50">
                    <r.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-semibold text-forest-900">{r.title}</h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-charcoal-600">{r.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-start gap-3 rounded-2xl bg-terracotta-50 border border-terracotta-200 p-4 text-xs leading-relaxed text-terracotta-800">
              <Heart className="mt-0.5 h-4 w-4 shrink-0 text-terracotta-600" />
              No prior rescue experience is required—we provide orientation and compassionate handling guidance for every new volunteer.
            </div>
          </FadeUp>

          <FadeUp delay={0.1} className="lg:col-span-7">
            <div className="rounded-[2rem] border border-cream-400 bg-cream-50 p-7 shadow-editorial sm:p-10">
              <h2 className="font-display text-2xl font-medium text-forest-900">
                Volunteer Registration
              </h2>
              <p className="mt-1.5 text-sm text-charcoal-500">
                Share a few details and our volunteer coordinator will reach out.
              </p>
              <div className="mt-7">
                <EnquiryForm
                  type="volunteer"
                  submitLabel="Register as Volunteer"
                  defaultSubject="Volunteer Registration"
                  successTitle="Welcome to the kindness community!"
                  successText="We have received your volunteer registration. Our team will contact you soon with upcoming orientation details."
                  extraFields={[
                    {
                      key: 'areaOfInterest',
                      label: 'Preferred Role',
                      type: 'select',
                      required: true,
                      options: [
                        'Emergency Rescue Support',
                        'Feeding Drives',
                        'Medical & Foster Care',
                        'Vaccination & Awareness Camps',
                        'Photography / Video / Social Media',
                        'Logistics & Transport',
                      ],
                    },
                    {
                      key: 'availability',
                      label: 'Availability',
                      type: 'select',
                      options: ['Weekends', 'Weekdays', 'Evenings / Mornings', 'On-call Emergencies', 'Flexible'],
                    },
                    {
                      key: 'city',
                      label: 'City / Area / Locality',
                      placeholder: 'Your neighborhood or city',
                      fullWidth: true,
                    },
                  ]}
                />
              </div>
            </div>
          </FadeUp>
        </div>
      </section>
    </PublicShell>
  );
}
