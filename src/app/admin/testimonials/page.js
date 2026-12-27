'use client';

import { useEffect, useState } from 'react';
import { Loader2, Plus, Quote, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { useToast } from '@/components/ui/ToastProvider';

export default function AdminTestimonialsPage() {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [form, setForm] = useState({ authorName: '', role: 'Volunteer', location: '', quote: '' });

  async function load() {
    try {
      const res = await fetch('/api/admin/testimonials', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok) setItems(data.testimonials || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/testimonials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, isPublished: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Could not add testimonial.', 'error');
        return;
      }
      toast('Verified testimonial published!');
      setForm({ authorName: '', role: 'Volunteer', location: '', quote: '' });
      load();
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    const res = await fetch(`/api/admin/testimonials/${deleting._id}`, { method: 'DELETE' });
    if (res.ok) {
      toast('Testimonial removed.');
      setDeleting(null);
      load();
    }
  }

  return (
    <AdminShell
      title="Testimonials & Supporters"
      subtitle="Publish genuine reflections from real volunteers, supporters, and citizens who witnessed your work."
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form onSubmit={handleAdd} className="rounded-3xl border border-cream-400 bg-cream-50 p-6 shadow-card lg:col-span-5 space-y-4 h-fit">
          <h2 className="font-display text-xl font-medium text-forest-900">Add Verified Testimonial</h2>
          <div>
            <label className="label-editorial">Person&apos;s Name *</label>
            <input required className="input-editorial" value={form.authorName} onChange={(e) => setForm({ ...form, authorName: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-editorial">Role</label>
              <input className="input-editorial" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="Volunteer / Supporter" />
            </div>
            <div>
              <label className="label-editorial">Location</label>
              <input className="input-editorial" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="City" />
            </div>
          </div>
          <div>
            <label className="label-editorial">Quote *</label>
            <textarea required rows={4} className="input-editorial" value={form.quote} onChange={(e) => setForm({ ...form, quote: e.target.value })} />
          </div>
          <button type="submit" disabled={saving} className="btn-primary w-full justify-center py-2.5 text-xs">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Publish Testimonial
          </button>
        </form>

        <div className="lg:col-span-7">
          {loading ? (
            <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-terracotta-500" /></div>
          ) : items.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-cream-500 bg-cream-50 py-16 text-center text-sm text-charcoal-500">
              No testimonials published yet. Add verified supporter quotes using the form on the left.
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((t) => (
                <div key={t._id} className="rounded-3xl border border-cream-400 bg-cream-50 p-6 shadow-soft flex items-start justify-between gap-4">
                  <div>
                    <Quote className="h-5 w-5 text-terracotta-400" />
                    <p className="mt-2 font-display text-base italic text-forest-900">“{t.quote}”</p>
                    <p className="mt-3 text-xs font-semibold text-charcoal-700">
                      {t.authorName} · <span className="font-normal text-charcoal-500">{[t.role, t.location].filter(Boolean).join(' · ')}</span>
                    </p>
                  </div>
                  <button type="button" onClick={() => setDeleting(t)} className="rounded-xl p-2 text-red-600 hover:bg-red-50 shrink-0">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleting)}
        title="Delete testimonial?"
        description={`Remove quote from "${deleting?.authorName}"?`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </AdminShell>
  );
}
