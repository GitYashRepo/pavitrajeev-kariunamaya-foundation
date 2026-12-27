'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Ambulance, Mail } from 'lucide-react';
import { EnquiryForm } from '@/components/public/EnquiryForm';

export function ContactTabs({ initialTab = 'contact' }) {
  const searchParams = useSearchParams();
  const queryTab = searchParams.get('tab');
  const [tab, setTab] = useState(
    queryTab === 'rescue' || initialTab === 'rescue' ? 'rescue' : 'contact'
  );

  useEffect(() => {
    if (queryTab === 'rescue') setTab('rescue');
    else if (queryTab === 'contact') setTab('contact');
  }, [queryTab]);

  return (
    <div className="rounded-[2rem] border border-cream-400 bg-cream-50 p-7 shadow-editorial sm:p-10">
      <div className="mb-8 inline-flex rounded-full bg-cream-200 p-1.5">
        <button
          type="button"
          onClick={() => setTab('contact')}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition ${
            tab === 'contact'
              ? 'bg-forest-700 text-cream-50 shadow-soft'
              : 'text-charcoal-600 hover:text-forest-800'
          }`}
        >
          <Mail className="h-3.5 w-3.5" />
          General Enquiry
        </button>
        <button
          type="button"
          onClick={() => setTab('rescue')}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition ${
            tab === 'rescue'
              ? 'bg-terracotta-500 text-cream-50 shadow-soft'
              : 'text-charcoal-600 hover:text-terracotta-700'
          }`}
        >
          <Ambulance className="h-3.5 w-3.5" />
          Rescue Request
        </button>
      </div>

      {tab === 'contact' ? (
        <>
          <h2 className="font-display text-2xl font-medium text-forest-900">Send Us a Message</h2>
          <p className="mt-1.5 text-sm text-charcoal-500">
            Questions about our work, partnerships, feeding drives, or awareness sessions? We would love to hear from you.
          </p>
          <div className="mt-7">
            <EnquiryForm
              key="contact-form"
              type="contact"
              submitLabel="Send Message"
              successTitle="Message received"
              successText="Thank you for writing to Pavitra Jeev Karunamaya Foundation. We will respond soon."
            />
          </div>
        </>
      ) : (
        <>
          <h2 className="font-display text-2xl font-medium text-terracotta-700">
            Report an Injured or Distressed Animal
          </h2>
          <p className="mt-1.5 text-sm text-charcoal-600">
            Please share exact landmark details and stay safely nearby if possible. Our rescue coordination team reviews requests as volunteers are available.
          </p>
          <div className="mt-7">
            <EnquiryForm
              key="rescue-form"
              type="rescue_request"
              submitLabel="Submit Rescue Request"
              defaultSubject="Animal Rescue Request"
              successTitle="Rescue request logged"
              successText="Thank you for caring enough to stop and help. Our rescue team has received the details and will reach out promptly."
              extraFields={[
                {
                  key: 'location',
                  label: 'Exact Location / Landmark',
                  required: true,
                  placeholder: 'Street, landmark, area, city',
                  fullWidth: true,
                },
                {
                  key: 'urgency',
                  label: 'Urgency Level',
                  type: 'select',
                  required: true,
                  options: [
                    'Critical — Accident / Heavy Bleeding',
                    'Urgent — Cannot Walk / Severe Infection',
                    'Moderate — Injury / Skin Condition / Illness',
                    'Abandoned Puppy / Needs Shelter',
                  ],
                },
                {
                  key: 'animalType',
                  label: 'Animal Type',
                  type: 'select',
                  options: ['Stray Dog', 'Puppy', 'Cat / Kitten', 'Cow / Cattle', 'Bird', 'Other Animal'],
                },
              ]}
            />
          </div>
        </>
      )}
    </div>
  );
}
