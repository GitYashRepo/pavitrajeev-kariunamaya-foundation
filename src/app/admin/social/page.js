'use client';

import { useEffect, useState } from 'react';
import { Facebook, Instagram, Loader2, MessageCircle, Save, Youtube } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { useToast } from '@/components/ui/ToastProvider';

export default function AdminSocialPage() {
  const { toast } = useToast();
  const [links, setLinks] = useState({ instagram: '', facebook: '', youtube: '', whatsapp: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/admin/content', { cache: 'no-store' });
        const data = await res.json();
        if (res.ok && data.content?.socialLinks) {
          setLinks({
            instagram: data.content.socialLinks.instagram || '',
            facebook: data.content.socialLinks.facebook || '',
            youtube: data.content.socialLinks.youtube || '',
            whatsapp: data.content.socialLinks.whatsapp || '',
          });
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ socialLinks: links }),
      });
      if (res.ok) {
        toast('Social media links updated across the entire website!');
      } else {
        toast('Failed to save social links.', 'error');
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell
      title="Social Media Management"
      subtitle="Update your official social profile links. Changes automatically sync across the homepage and footer."
    >
      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-terracotta-500" /></div>
      ) : (
        <form onSubmit={handleSave} className="max-w-2xl rounded-3xl border border-cream-400 bg-cream-50 p-6 shadow-card sm:p-8 space-y-5">
          <div>
            <label className="label-editorial flex items-center gap-2">
              <Instagram className="h-4 w-4 text-terracotta-600" /> Instagram URL
            </label>
            <input
              type="url"
              className="input-editorial"
              placeholder="https://instagram.com/your-handle"
              value={links.instagram}
              onChange={(e) => setLinks({ ...links, instagram: e.target.value })}
            />
          </div>
          <div>
            <label className="label-editorial flex items-center gap-2">
              <Facebook className="h-4 w-4 text-forest-700" /> Facebook Page URL
            </label>
            <input
              type="url"
              className="input-editorial"
              placeholder="https://facebook.com/your-page"
              value={links.facebook}
              onChange={(e) => setLinks({ ...links, facebook: e.target.value })}
            />
          </div>
          <div>
            <label className="label-editorial flex items-center gap-2">
              <Youtube className="h-4 w-4 text-red-600" /> YouTube Channel URL
            </label>
            <input
              type="url"
              className="input-editorial"
              placeholder="https://youtube.com/@your-channel"
              value={links.youtube}
              onChange={(e) => setLinks({ ...links, youtube: e.target.value })}
            />
          </div>
          <div>
            <label className="label-editorial flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-emerald-600" /> WhatsApp Channel / Link (Optional)
            </label>
            <input
              type="url"
              className="input-editorial"
              placeholder="https://wa.me/91XXXXXXXXXX"
              value={links.whatsapp}
              onChange={(e) => setLinks({ ...links, whatsapp: e.target.value })}
            />
          </div>

          <button type="submit" disabled={saving} className="btn-primary py-3 text-xs">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Social Links
          </button>
        </form>
      )}
    </AdminShell>
  );
}
