'use client';

import { useState } from 'react';
import { Check, Copy, Heart, Landmark, QrCode, ShieldCheck } from 'lucide-react';
import { EnquiryForm } from '@/components/public/EnquiryForm';
import { useToast } from '@/components/ui/ToastProvider';

function CopyButton({ value, label }) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast(`${label} copied to clipboard.`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast('Could not copy automatically. Please copy manually.', 'error');
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 rounded-full border border-cream-400 bg-cream-100 px-3 py-1 text-xs font-semibold text-forest-800 transition hover:bg-cream-200"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-forest-600" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

export function DonateClient({ donationInfo }) {
  const info = donationInfo || {};
  const hasBankDetails = Boolean(info.accountNumber || info.ifscCode || info.bankName);
  const hasUpi = Boolean(info.upiId);
  const tiers = info.tiers || [];

  return (
    <div className="space-y-16">
      {/* Contribution Pathways */}
      {tiers.length > 0 && (
        <div id="sponsor" className="scroll-mt-28">
          <p className="eyebrow">Where Your Support Goes</p>
          <h2 className="mt-3 font-display text-3xl font-medium text-forest-900 sm:text-4xl">
            Meaningful Ways to Help
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {tiers.map((tier, idx) => (
              <div
                key={tier.title || idx}
                className="flex flex-col rounded-3xl border border-cream-400 bg-cream-50 p-6 shadow-card"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-terracotta-100 text-terracotta-600">
                  <Heart className="h-5 w-5 fill-current" />
                </div>
                <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-forest-700">
                  {tier.impactNote || 'Care Fund'}
                </p>
                <h3 className="mt-1 font-display text-xl font-medium text-forest-900">
                  {tier.title}
                </h3>
                {tier.amount && (
                  <p className="mt-2 font-display text-2xl font-semibold text-terracotta-600">
                    {tier.amount}
                  </p>
                )}
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-charcoal-600">
                  {tier.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Payment details + Donation Enquiry */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-[2rem] border border-cream-400 bg-forest-800 p-8 text-cream-50 shadow-editorial">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-terracotta-500 text-cream-50">
                <Landmark className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-xl font-medium text-cream-50">Direct Contribution</h3>
                <p className="text-xs text-cream-200/70">Verified Foundation Details</p>
              </div>
            </div>

            {!hasUpi && !hasBankDetails && !info.qrImageUrl ? (
              <div className="mt-6 rounded-2xl border border-cream-50/15 bg-cream-50/10 p-5 text-sm leading-relaxed text-cream-100/85">
                Official bank and UPI payment details are being finalized by the foundation administrator. Please submit the pledge / donation enquiry form alongside to receive verified payment details directly from our team.
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {info.qrImageUrl && (
                  <div className="rounded-2xl bg-white p-4 text-center">
                    <img
                      src={info.qrImageUrl}
                      alt="Foundation UPI QR Code"
                      className="mx-auto max-h-56 w-auto rounded-xl object-contain"
                    />
                    <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-charcoal-600">
                      <QrCode className="h-3.5 w-3.5" /> Scan with any UPI app
                    </p>
                  </div>
                )}

                {hasUpi && (
                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-cream-50/10 p-4">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-terracotta-300">
                        UPI ID
                      </p>
                      <p className="mt-0.5 truncate font-mono text-sm text-cream-50">{info.upiId}</p>
                    </div>
                    <CopyButton value={info.upiId} label="UPI ID" />
                  </div>
                )}

                {hasBankDetails && (
                  <div className="space-y-2.5 rounded-2xl bg-cream-50/10 p-4 text-sm">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-terracotta-300">
                      Bank Transfer
                    </p>
                    {info.accountName && (
                      <div className="flex justify-between gap-2">
                        <span className="text-cream-200/70">Account Name</span>
                        <span className="text-right font-medium text-cream-50">{info.accountName}</span>
                      </div>
                    )}
                    {info.bankName && (
                      <div className="flex justify-between gap-2">
                        <span className="text-cream-200/70">Bank</span>
                        <span className="text-right font-medium text-cream-50">{info.bankName}</span>
                      </div>
                    )}
                    {info.accountNumber && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-cream-200/70">Account No.</span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-cream-50">{info.accountNumber}</span>
                          <CopyButton value={info.accountNumber} label="Account Number" />
                        </div>
                      </div>
                    )}
                    {info.ifscCode && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-cream-200/70">IFSC</span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-cream-50">{info.ifscCode}</span>
                          <CopyButton value={info.ifscCode} label="IFSC" />
                        </div>
                      </div>
                    )}
                    {info.branch && (
                      <div className="flex justify-between gap-2">
                        <span className="text-cream-200/70">Branch</span>
                        <span className="text-right text-cream-50">{info.branch}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {info.taxNote && (
              <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-cream-200/75">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-terracotta-300" />
                {info.taxNote}
              </p>
            )}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-[2rem] border border-cream-400 bg-cream-50 p-7 shadow-editorial sm:p-10">
            <h2 className="font-display text-2xl font-medium text-forest-900">
              Donation / Sponsorship Enquiry
            </h2>
            <p className="mt-1.5 text-sm text-charcoal-500">
              Share your pledge, ask about sponsoring a recovering dog, or send confirmation details to receive a receipt and updates.
            </p>
            <div className="mt-7">
              <EnquiryForm
                type="donation"
                submitLabel="Submit Support Enquiry"
                defaultSubject="Donation / Support Enquiry"
                successTitle="Thank you for your generosity!"
                successText="Our team has received your support enquiry and will reach out with verification, receipt, or sponsorship details."
                extraFields={[
                  {
                    key: 'purpose',
                    label: 'Support Focus',
                    type: 'select',
                    options: [
                      'Emergency Rescue & Surgery',
                      'Street Dog Feeding Drive',
                      'Vaccination & Healthcare',
                      'Sponsor a Recovering Dog',
                      'In-Kind Supplies (Food/Medicines/Blankets)',
                      'General Foundation Support',
                    ],
                  },
                  {
                    key: 'amount',
                    label: 'Planned Amount (Optional)',
                    placeholder: 'e.g. ₹1,500',
                  },
                ]}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
