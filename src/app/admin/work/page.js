'use client';

import { useEffect, useState } from 'react';
import { Edit3, Loader2, Save, Upload, X } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { WorkIcon } from '@/components/ui/WorkIcon';
import { useToast } from '@/components/ui/ToastProvider';
import { uploadImageWithProgress } from '@/lib/adminUpload';

export default function AdminWorkPage() {
  const { toast } = useToast();
  const [pillars, setPillars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    try {
      const res = await fetch('/api/admin/work', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok) setPillars(data.pillars || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/work/${editing._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editing.title,
          shortDescription: editing.shortDescription,
          fullDescription: editing.fullDescription,
          imageUrl: editing.imageUrl,
          videoType: editing.videoType || 'none',
          videoUrl: editing.videoUrl || '',
          highlights: String(editing.highlightsText || '')
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
          isPublished: editing.isPublished,
        }),
      });
      if (res.ok) {
        toast('Program updated live!');
        setEditing(null);
        load();
      } else {
        const d = await res.json();
        toast(d.error || 'Update failed.', 'error');
      }
    } finally {
      setSaving(false);
    }
  }

  async function uploadCover(file) {
    if (!file) return;
    try {
      const res = await uploadImageWithProgress({
        file,
        title: `${editing.title} cover`,
        registerInLibrary: false,
      });
      setEditing((prev) => ({ ...prev, imageUrl: res.asset?.url || '' }));
      toast('Cover image uploaded!');
    } catch (err) {
      toast(err.message, 'error');
    }
  }

  return (
    <AdminShell
      title="Our Work Pillars"
      subtitle="Manage imagery, videos, descriptions, and highlights for every program section."
    >
      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-terracotta-500" /></div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {pillars.map((p) => (
            <div key={p._id} className="overflow-hidden rounded-3xl border border-cream-400 bg-cream-50 shadow-card">
              <div className="relative aspect-[4/3] bg-cream-200">
                <img src={p.imageUrl || '/images/work-rescue.jpg'} alt={p.title} className="h-full w-full object-cover" />
                <div className="absolute left-3 top-3 flex h-10 w-10 items-center justify-center rounded-xl bg-cream-50/90 text-forest-800">
                  <WorkIcon name={p.iconKey} className="h-5 w-5" />
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-display text-lg font-medium text-forest-900">{p.title}</h3>
                <p className="mt-1.5 line-clamp-2 text-xs text-charcoal-600">{p.shortDescription}</p>
                <div className="mt-4 flex items-center justify-between border-t border-cream-300 pt-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${p.isPublished ? 'bg-forest-100 text-forest-800' : 'bg-charcoal-100 text-charcoal-600'}`}>
                    {p.isPublished ? 'Published' : 'Hidden'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setEditing({ ...p, highlightsText: (p.highlights || []).join('\n') })}
                    className="btn-secondary py-1.5 text-xs"
                  >
                    <Edit3 className="h-3.5 w-3.5" /> Edit
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div onClick={() => setEditing(null)} className="absolute inset-0 bg-charcoal-900/55 backdrop-blur-sm" />
          <form onSubmit={handleSave} className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-cream-400 bg-cream-50 p-6 shadow-editorial space-y-4 sm:p-8">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-2xl font-medium text-forest-900">Edit Work Pillar</h3>
              <button type="button" onClick={() => setEditing(null)} className="rounded-full p-1 hover:bg-cream-200"><X className="h-5 w-5" /></button>
            </div>
            <div>
              <label className="label-editorial">Program Title</label>
              <input className="input-editorial" required value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </div>
            <div>
              <label className="label-editorial">Short Card Description</label>
              <textarea rows={2} className="input-editorial" required value={editing.shortDescription} onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })} />
            </div>
            <div>
              <label className="label-editorial">Full Program Description</label>
              <textarea rows={3} className="input-editorial" value={editing.fullDescription || ''} onChange={(e) => setEditing({ ...editing, fullDescription: e.target.value })} />
            </div>
            <div>
              <label className="label-editorial">Key Highlights (one per line)</label>
              <textarea rows={3} className="input-editorial" value={editing.highlightsText || ''} onChange={(e) => setEditing({ ...editing, highlightsText: e.target.value })} />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <input className="input-editorial flex-1" value={editing.imageUrl || ''} onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })} placeholder="Cover image URL" />
              <label className="btn-secondary cursor-pointer py-2.5 text-xs">
                <Upload className="h-3.5 w-3.5" /> Upload Cover
                <input type="file" accept="image/*" className="hidden" onChange={(e) => uploadCover(e.target.files?.[0])} />
              </label>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="label-editorial">Video Source</label>
                <select className="input-editorial" value={editing.videoType || 'none'} onChange={(e) => setEditing({ ...editing, videoType: e.target.value })}>
                  <option value="none">No video (use image)</option>
                  <option value="youtube">YouTube URL</option>
                  <option value="upload">Direct MP4 URL</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="label-editorial">Video URL</label>
                <input className="input-editorial" value={editing.videoUrl || ''} onChange={(e) => setEditing({ ...editing, videoUrl: e.target.value })} placeholder="Paste YouTube or uploaded video URL" />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-charcoal-700">
              <input type="checkbox" checked={editing.isPublished} onChange={(e) => setEditing({ ...editing, isPublished: e.target.checked })} className="h-4 w-4 accent-forest-700" />
              Published on website
            </label>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="btn-secondary py-2 text-xs">Cancel</button>
              <button type="submit" disabled={saving} className="btn-primary py-2 text-xs">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save Program
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminShell>
  );
}
