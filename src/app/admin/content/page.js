'use client';

import { useEffect, useState } from 'react';
import { Loader2, Plus, Save, Trash2, Upload } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { useToast } from '@/components/ui/ToastProvider';
import { uploadImageWithProgress, uploadVideoSmart } from '@/lib/adminUpload';

const TABS = [
  { id: 'hero', label: 'Hero Section' },
  { id: 'about', label: 'About Us' },
  { id: 'mission', label: 'Mission & Vision' },
  { id: 'impact', label: 'Impact Stats' },
  { id: 'contact', label: 'Contact Details' },
  { id: 'donation', label: 'Donation / UPI / Bank' },
  { id: 'footer', label: 'Footer & Legal' },
  { id: 'visibility', label: 'Homepage Sections' },
];

export default function AdminContentPage() {
  const { toast } = useToast();
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState('hero');
  const [uploadingField, setUploadingField] = useState('');
  const [uploadPct, setUploadPct] = useState(0);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/admin/content', { cache: 'no-store' });
        const data = await res.json();
        if (res.ok) setContent(data.content);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const updateNested = (section, field, value) => {
    setContent((prev) => ({
      ...prev,
      [section]: { ...(prev?.[section] || {}), [field]: value },
    }));
  };

  async function saveSection(e) {
    if (e) e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(content),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Could not save changes.', 'error');
        return;
      }
      setContent(data.content);
      toast('Website content saved & published live!');
    } catch {
      toast('Network error saving content.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleAssetUpload(file, targetSection, targetField, isVideo = false) {
    if (!file) return;
    const key = `${targetSection}.${targetField}`;
    setUploadingField(key);
    setUploadPct(0);
    try {
      if (isVideo) {
        const res = await uploadVideoSmart({
          file,
          title: 'Hero Background Video',
          category: 'general',
          websiteSection: 'hero',
          onProgress: setUploadPct,
        });
        updateNested(targetSection, 'mediaType', 'video');
        updateNested(targetSection, targetField, res.item?.url);
        updateNested(targetSection, 'mediaPublicId', res.item?.publicId || '');
      } else {
        const res = await uploadImageWithProgress({
          file,
          title: `${targetSection} image`,
          registerInLibrary: false,
          onProgress: setUploadPct,
        });
        if (targetSection === 'hero') {
          updateNested('hero', 'mediaType', 'image');
          updateNested('hero', 'mediaPublicId', res.asset?.publicId || '');
        }
        updateNested(targetSection, targetField, res.asset?.url);
      }
      toast('Media uploaded! Remember to click Save Changes.');
    } catch (err) {
      toast(err?.message || 'Upload failed.', 'error');
    } finally {
      setUploadingField('');
      setUploadPct(0);
    }
  }

  return (
    <AdminShell
      title="Website Content Management"
      subtitle="Edit hero text, about copy, mission, verified impact stats, contact details, donations, and footer."
      actions={
        <button type="button" onClick={saveSection} disabled={saving || !content} className="btn-primary py-2.5 text-xs">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save &amp; Publish Changes
        </button>
      }
    >
      {loading || !content ? (
        <div className="flex justify-center py-24">
          <Loader2 className="h-6 w-6 animate-spin text-terracotta-500" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Tabs */}
          <div className="flex flex-wrap gap-2">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  tab === t.id
                    ? 'bg-forest-700 text-cream-50 shadow-soft'
                    : 'border border-cream-400 bg-cream-50 text-charcoal-700 hover:bg-cream-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <form onSubmit={saveSection} className="rounded-3xl border border-cream-400 bg-cream-50 p-6 shadow-card sm:p-8 space-y-6">
            {tab === 'hero' && (
              <>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="label-editorial">Eyebrow Label</label>
                    <input
                      className="input-editorial"
                      value={content.hero?.eyebrow || ''}
                      onChange={(e) => updateNested('hero', 'eyebrow', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="label-editorial">Background Media Type</label>
                    <select
                      className="input-editorial"
                      value={content.hero?.mediaType || 'image'}
                      onChange={(e) => updateNested('hero', 'mediaType', e.target.value)}
                    >
                      <option value="image">Image</option>
                      <option value="video">Direct Video (MP4/WebM)</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="label-editorial">Hero Headline</label>
                  <input
                    className="input-editorial font-display text-lg"
                    value={content.hero?.heading || ''}
                    onChange={(e) => updateNested('hero', 'heading', e.target.value)}
                  />
                </div>
                <div>
                  <label className="label-editorial">Hero Supporting Description</label>
                  <textarea
                    rows={3}
                    className="input-editorial"
                    value={content.hero?.description || ''}
                    onChange={(e) => updateNested('hero', 'description', e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="label-editorial">Primary CTA Text</label>
                    <input
                      className="input-editorial"
                      value={content.hero?.primaryCtaLabel || ''}
                      onChange={(e) => updateNested('hero', 'primaryCtaLabel', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="label-editorial">Secondary CTA Text</label>
                    <input
                      className="input-editorial"
                      value={content.hero?.secondaryCtaLabel || ''}
                      onChange={(e) => updateNested('hero', 'secondaryCtaLabel', e.target.value)}
                    />
                  </div>
                </div>
                <div className="rounded-2xl border border-cream-400 bg-cream-100/70 p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-forest-800">
                        Hero Background Image or Video
                      </p>
                      <p className="text-xs text-charcoal-500">Upload a photo or looping MP4/WebM hero clip.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <label className="btn-secondary cursor-pointer py-2 text-xs">
                        <Upload className="h-3.5 w-3.5" />
                        Upload Image
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleAssetUpload(e.target.files?.[0], 'hero', 'mediaUrl', false)}
                        />
                      </label>
                      <label className="btn-primary cursor-pointer py-2 text-xs">
                        <Upload className="h-3.5 w-3.5" />
                        Upload Video
                        <input
                          type="file"
                          accept="video/*"
                          className="hidden"
                          onChange={(e) => handleAssetUpload(e.target.files?.[0], 'hero', 'mediaUrl', true)}
                        />
                      </label>
                    </div>
                  </div>
                  {uploadingField === 'hero.mediaUrl' && (
                    <div className="space-y-1">
                      <div className="h-2 overflow-hidden rounded-full bg-cream-300">
                        <div className="h-full bg-terracotta-500 transition-all" style={{ width: `${uploadPct}%` }} />
                      </div>
                      <p className="text-xs text-charcoal-600">Uploading... {uploadPct}%</p>
                    </div>
                  )}
                  <input
                    className="input-editorial"
                    placeholder="Hero media URL"
                    value={content.hero?.mediaUrl || ''}
                    onChange={(e) => updateNested('hero', 'mediaUrl', e.target.value)}
                  />
                  {content.hero?.mediaUrl && (
                    <div className="overflow-hidden rounded-2xl border border-cream-400 bg-charcoal-900 max-h-60">
                      {content.hero.mediaType === 'video' ? (
                        <video src={content.hero.mediaUrl} controls className="max-h-60 w-full object-contain" />
                      ) : (
                        <img src={content.hero.mediaUrl} alt="Hero preview" className="max-h-60 w-full object-cover" />
                      )}
                    </div>
                  )}
                </div>
              </>
            )}

            {tab === 'about' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="label-editorial">Eyebrow</label>
                    <input className="input-editorial" value={content.about?.eyebrow || ''} onChange={(e) => updateNested('about', 'eyebrow', e.target.value)} />
                  </div>
                  <div>
                    <label className="label-editorial">Section Heading</label>
                    <input className="input-editorial" value={content.about?.heading || ''} onChange={(e) => updateNested('about', 'heading', e.target.value)} />
                  </div>
                </div>
                <div>
                  <label className="label-editorial">Who We Are</label>
                  <textarea rows={3} className="input-editorial" value={content.about?.whoWeAre || ''} onChange={(e) => updateNested('about', 'whoWeAre', e.target.value)} />
                </div>
                <div>
                  <label className="label-editorial">Why the Organisation Started</label>
                  <textarea rows={3} className="input-editorial" value={content.about?.whyStarted || ''} onChange={(e) => updateNested('about', 'whyStarted', e.target.value)} />
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="label-editorial">Our Commitment</label>
                    <textarea rows={3} className="input-editorial" value={content.about?.commitment || ''} onChange={(e) => updateNested('about', 'commitment', e.target.value)} />
                  </div>
                  <div>
                    <label className="label-editorial">Our Approach</label>
                    <textarea rows={3} className="input-editorial" value={content.about?.approach || ''} onChange={(e) => updateNested('about', 'approach', e.target.value)} />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <input className="input-editorial flex-1" value={content.about?.imageUrl || ''} onChange={(e) => updateNested('about', 'imageUrl', e.target.value)} placeholder="About image URL" />
                  <label className="btn-secondary cursor-pointer py-2.5 text-xs">
                    <Upload className="h-3.5 w-3.5" /> Upload About Photo
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleAssetUpload(e.target.files?.[0], 'about', 'imageUrl', false)} />
                  </label>
                </div>
              </div>
            )}

            {tab === 'mission' && (
              <div className="space-y-5">
                <div>
                  <label className="label-editorial">Mission Statement</label>
                  <textarea rows={3} className="input-editorial" value={content.missionVision?.mission || ''} onChange={(e) => updateNested('missionVision', 'mission', e.target.value)} />
                </div>
                <div>
                  <label className="label-editorial">Vision Statement</label>
                  <textarea rows={3} className="input-editorial" value={content.missionVision?.vision || ''} onChange={(e) => updateNested('missionVision', 'vision', e.target.value)} />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <input className="input-editorial flex-1" value={content.missionVision?.bannerImageUrl || ''} onChange={(e) => updateNested('missionVision', 'bannerImageUrl', e.target.value)} placeholder="Banner image URL" />
                  <label className="btn-secondary cursor-pointer py-2.5 text-xs">
                    <Upload className="h-3.5 w-3.5" /> Upload Banner
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleAssetUpload(e.target.files?.[0], 'missionVision', 'bannerImageUrl', false)} />
                  </label>
                </div>

                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <label className="label-editorial mb-0">Core Values</label>
                    <button
                      type="button"
                      onClick={() =>
                        updateNested('missionVision', 'values', [
                          ...(content.missionVision?.values || []),
                          { title: '', description: '' },
                        ])
                      }
                      className="btn-secondary py-1.5 text-xs"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Value
                    </button>
                  </div>
                  <div className="space-y-3">
                    {(content.missionVision?.values || []).map((val, idx) => (
                      <div key={idx} className="flex flex-col gap-3 rounded-2xl border border-cream-400 bg-cream-100/60 p-4 sm:flex-row">
                        <input
                          className="input-editorial sm:w-56"
                          placeholder="Value title"
                          value={val.title || ''}
                          onChange={(e) => {
                            const next = [...content.missionVision.values];
                            next[idx] = { ...next[idx], title: e.target.value };
                            updateNested('missionVision', 'values', next);
                          }}
                        />
                        <input
                          className="input-editorial flex-1"
                          placeholder="Short description"
                          value={val.description || ''}
                          onChange={(e) => {
                            const next = [...content.missionVision.values];
                            next[idx] = { ...next[idx], description: e.target.value };
                            updateNested('missionVision', 'values', next);
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = content.missionVision.values.filter((_, i) => i !== idx);
                            updateNested('missionVision', 'values', next);
                          }}
                          className="self-center rounded-xl p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {tab === 'impact' && (
              <div className="space-y-4">
                <p className="text-sm text-charcoal-600">
                  Enter only verified, real numbers from your foundation records. Leave a value blank to show an honest placeholder (“—”) until ready.
                </p>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {(content.impactStats || []).map((stat, idx) => (
                    <div key={stat.key || idx} className="rounded-2xl border border-cream-400 bg-cream-100/60 p-4 space-y-3">
                      <input
                        className="input-editorial font-semibold"
                        value={stat.label || ''}
                        onChange={(e) => {
                          const next = [...content.impactStats];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setContent({ ...content, impactStats: next });
                        }}
                      />
                      <div className="flex gap-3">
                        <input
                          className="input-editorial flex-1"
                          placeholder="Verified value (e.g. 120)"
                          value={stat.value || ''}
                          onChange={(e) => {
                            const next = [...content.impactStats];
                            next[idx] = { ...next[idx], value: e.target.value };
                            setContent({ ...content, impactStats: next });
                          }}
                        />
                        <input
                          className="input-editorial w-20"
                          placeholder="+"
                          value={stat.suffix || ''}
                          onChange={(e) => {
                            const next = [...content.impactStats];
                            next[idx] = { ...next[idx], suffix: e.target.value };
                            setContent({ ...content, impactStats: next });
                          }}
                        />
                      </div>
                      <input
                        className="input-editorial text-xs"
                        placeholder="Short caption"
                        value={stat.description || ''}
                        onChange={(e) => {
                          const next = [...content.impactStats];
                          next[idx] = { ...next[idx], description: e.target.value };
                          setContent({ ...content, impactStats: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'contact' && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="label-editorial">Email Address</label>
                  <input className="input-editorial" type="email" value={content.contact?.email || ''} onChange={(e) => updateNested('contact', 'email', e.target.value)} />
                </div>
                <div>
                  <label className="label-editorial">Rescue Helpline</label>
                  <input className="input-editorial" value={content.contact?.rescueHelpline || ''} onChange={(e) => updateNested('contact', 'rescueHelpline', e.target.value)} />
                </div>
                <div>
                  <label className="label-editorial">General Phone</label>
                  <input className="input-editorial" value={content.contact?.phone || ''} onChange={(e) => updateNested('contact', 'phone', e.target.value)} />
                </div>
                <div>
                  <label className="label-editorial">Operating Hours</label>
                  <input className="input-editorial" value={content.contact?.operatingHours || ''} onChange={(e) => updateNested('contact', 'operatingHours', e.target.value)} />
                </div>
                <div className="sm:col-span-2">
                  <label className="label-editorial">Street Address</label>
                  <input className="input-editorial" value={content.contact?.address || ''} onChange={(e) => updateNested('contact', 'address', e.target.value)} />
                </div>
                <div>
                  <label className="label-editorial">City</label>
                  <input className="input-editorial" value={content.contact?.city || ''} onChange={(e) => updateNested('contact', 'city', e.target.value)} />
                </div>
                <div>
                  <label className="label-editorial">State</label>
                  <input className="input-editorial" value={content.contact?.state || ''} onChange={(e) => updateNested('contact', 'state', e.target.value)} />
                </div>
              </div>
            )}

            {tab === 'donation' && (
              <div className="space-y-5">
                <div>
                  <label className="label-editorial">Donate Page Heading</label>
                  <input className="input-editorial" value={content.donationInfo?.heading || ''} onChange={(e) => updateNested('donationInfo', 'heading', e.target.value)} />
                </div>
                <div>
                  <label className="label-editorial">Description</label>
                  <textarea rows={3} className="input-editorial" value={content.donationInfo?.description || ''} onChange={(e) => updateNested('donationInfo', 'description', e.target.value)} />
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="label-editorial">UPI ID</label>
                    <input className="input-editorial" placeholder="foundation@upi" value={content.donationInfo?.upiId || ''} onChange={(e) => updateNested('donationInfo', 'upiId', e.target.value)} />
                  </div>
                  <div>
                    <label className="label-editorial">Account Name</label>
                    <input className="input-editorial" value={content.donationInfo?.accountName || ''} onChange={(e) => updateNested('donationInfo', 'accountName', e.target.value)} />
                  </div>
                  <div>
                    <label className="label-editorial">Bank Name</label>
                    <input className="input-editorial" value={content.donationInfo?.bankName || ''} onChange={(e) => updateNested('donationInfo', 'bankName', e.target.value)} />
                  </div>
                  <div>
                    <label className="label-editorial">Account Number</label>
                    <input className="input-editorial" value={content.donationInfo?.accountNumber || ''} onChange={(e) => updateNested('donationInfo', 'accountNumber', e.target.value)} />
                  </div>
                  <div>
                    <label className="label-editorial">IFSC Code</label>
                    <input className="input-editorial" value={content.donationInfo?.ifscCode || ''} onChange={(e) => updateNested('donationInfo', 'ifscCode', e.target.value)} />
                  </div>
                  <div>
                    <label className="label-editorial">Branch</label>
                    <input className="input-editorial" value={content.donationInfo?.branch || ''} onChange={(e) => updateNested('donationInfo', 'branch', e.target.value)} />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <input className="input-editorial flex-1" placeholder="UPI QR Code Image URL" value={content.donationInfo?.qrImageUrl || ''} onChange={(e) => updateNested('donationInfo', 'qrImageUrl', e.target.value)} />
                  <label className="btn-secondary cursor-pointer py-2.5 text-xs">
                    <Upload className="h-3.5 w-3.5" /> Upload QR Image
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleAssetUpload(e.target.files?.[0], 'donationInfo', 'qrImageUrl', false)} />
                  </label>
                </div>
                <div>
                  <label className="label-editorial">Receipt / Tax Note</label>
                  <input className="input-editorial" value={content.donationInfo?.taxNote || ''} onChange={(e) => updateNested('donationInfo', 'taxNote', e.target.value)} />
                </div>
              </div>
            )}

            {tab === 'footer' && (
              <div className="space-y-5">
                <div>
                  <label className="label-editorial">Footer NGO Description</label>
                  <textarea rows={3} className="input-editorial" value={content.footer?.description || ''} onChange={(e) => updateNested('footer', 'description', e.target.value)} />
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="label-editorial">Copyright Notice</label>
                    <input className="input-editorial" value={content.footer?.copyright || ''} onChange={(e) => updateNested('footer', 'copyright', e.target.value)} />
                  </div>
                  <div>
                    <label className="label-editorial">Registration Note (Optional)</label>
                    <input className="input-editorial" placeholder="Trust / NGO registration ID" value={content.footer?.registrationNote || ''} onChange={(e) => updateNested('footer', 'registrationNote', e.target.value)} />
                  </div>
                </div>
                <div>
                  <label className="label-editorial">Privacy Policy Text</label>
                  <textarea rows={5} className="input-editorial" value={content.footer?.privacyPolicy || ''} onChange={(e) => updateNested('footer', 'privacyPolicy', e.target.value)} />
                </div>
                <div>
                  <label className="label-editorial">Terms &amp; Conditions Text</label>
                  <textarea rows={5} className="input-editorial" value={content.footer?.termsConditions || ''} onChange={(e) => updateNested('footer', 'termsConditions', e.target.value)} />
                </div>
              </div>
            )}

            {tab === 'visibility' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  ['about', 'About the Foundation'],
                  ['impact', 'Our Impact Statistics'],
                  ['work', 'Our Work Pillars'],
                  ['stories', 'Featured Rescue Stories'],
                  ['videos', 'Rescue & Awareness Videos'],
                  ['gallery', 'Photo Gallery'],
                  ['support', 'Support Our Mission'],
                  ['testimonials', 'Testimonials & Supporters'],
                  ['social', 'Social Media Showcase'],
                ].map(([key, label]) => {
                  const enabled = content.sectionVisibility?.[key] !== false;
                  return (
                    <label
                      key={key}
                      className="flex cursor-pointer items-center justify-between rounded-2xl border border-cream-400 bg-cream-100/60 p-4"
                    >
                      <span className="text-sm font-medium text-forest-900">{label}</span>
                      <input
                        type="checkbox"
                        checked={enabled}
                        onChange={(e) => updateNested('sectionVisibility', key, e.target.checked)}
                        className="h-5 w-5 accent-forest-700"
                      />
                    </label>
                  );
                })}
              </div>
            )}
          </form>
        </div>
      )}
    </AdminShell>
  );
}
