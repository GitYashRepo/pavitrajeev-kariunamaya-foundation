'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Edit3,
  ExternalLink,
  Loader2,
  Plus,
  Save,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { useToast } from '@/components/ui/ToastProvider';
import { uploadImageWithProgress, uploadVideoSmart } from '@/lib/adminUpload';
import { RESCUE_STATUS_OPTIONS, formatDate } from '@/lib/constants';

const EMPTY_STORY = {
  dogName: '',
  rescueDate: '',
  location: '',
  medicalCondition: '',
  status: 'In Treatment',
  shortSummary: '',
  rescueDescription: '',
  treatmentDetails: '',
  recoveryJourney: '',
  beforeImageUrl: '',
  afterImageUrl: '',
  photos: [],
  videos: [],
  isFeatured: false,
  isPublished: true,
};

export default function AdminStoriesPage() {
  const { toast } = useToast();
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(EMPTY_STORY);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState('');
  const [newVideoUrl, setNewVideoUrl] = useState('');
  const [newVideoTitle, setNewVideoTitle] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  async function load() {
    try {
      const res = await fetch('/api/admin/stories', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok) setStories(data.stories || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function openNew() {
    setEditing({ ...EMPTY_STORY, photos: [], videos: [] });
    setModalOpen(true);
  }

  function openEdit(story) {
    setEditing({
      ...EMPTY_STORY,
      ...story,
      rescueDate: story.rescueDate ? new Date(story.rescueDate).toISOString().slice(0, 10) : '',
      photos: story.photos || [],
      videos: story.videos || [],
    });
    setModalOpen(true);
  }

  async function uploadSingle(file, fieldKey) {
    if (!file) return;
    setUploading(fieldKey);
    try {
      const res = await uploadImageWithProgress({
        file,
        title: `${editing.dogName || 'Rescue'} ${fieldKey}`,
        registerInLibrary: false,
      });
      setEditing((prev) => ({ ...prev, [fieldKey]: res.asset?.url || '' }));
      toast('Photo uploaded!');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setUploading('');
    }
  }

  async function uploadExtraPhotos(files) {
    if (!files?.length) return;
    setUploading('photos');
    try {
      const uploaded = [];
      for (const file of Array.from(files)) {
        const res = await uploadImageWithProgress({
          file,
          title: `${editing.dogName || 'Rescue'} photo`,
          registerInLibrary: false,
        });
        if (res.asset?.url) {
          uploaded.push({
            url: res.asset.url,
            caption: '',
            publicId: res.asset.publicId || '',
            storageProvider: res.asset.storageProvider || 'local',
          });
        }
      }
      setEditing((prev) => ({ ...prev, photos: [...(prev.photos || []), ...uploaded] }));
      toast(`Added ${uploaded.length} photo${uploaded.length > 1 ? 's' : ''}!`);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setUploading('');
    }
  }

  async function uploadStoryVideo(file) {
    if (!file) return;
    setUploading('video');
    try {
      const res = await uploadVideoSmart({
        file,
        title: `${editing.dogName || 'Rescue'} video`,
        category: 'rescue-operations',
        websiteSection: 'rescue_stories',
      });
      if (res.item?.url) {
        setEditing((prev) => ({
          ...prev,
          videos: [...(prev.videos || []), { url: res.item.url, type: 'upload', title: res.item.title, thumbnailUrl: '' }],
        }));
        toast('Video attached to story!');
      }
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setUploading('');
    }
  }

  function addYouTubeToStory() {
    if (!newVideoUrl.trim()) return;
    setEditing((prev) => ({
      ...prev,
      videos: [
        ...(prev.videos || []),
        { url: newVideoUrl.trim(), type: 'youtube', title: newVideoTitle.trim() || 'Rescue Video', thumbnailUrl: '' },
      ],
    }));
    setNewVideoUrl('');
    setNewVideoTitle('');
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const isEdit = Boolean(editing._id);
      const url = isEdit ? `/api/admin/stories/${editing._id}` : '/api/admin/stories';
      const res = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editing),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Could not save rescue story.', 'error');
        return;
      }
      toast(isEdit ? 'Rescue story updated!' : 'Rescue story published!');
      setModalOpen(false);
      load();
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      const res = await fetch(`/api/admin/stories/${deleting._id}`, { method: 'DELETE' });
      if (res.ok) {
        toast('Rescue story deleted.');
        setDeleting(null);
        load();
      }
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <AdminShell
      title="Rescue Stories"
      subtitle="Create and manage real rescue cases, treatments, before-and-after photos, and recovery videos."
      actions={
        <button type="button" onClick={openNew} className="btn-primary py-2.5 text-xs">
          <Plus className="h-4 w-4" /> New Rescue Story
        </button>
      }
    >
      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-terracotta-500" /></div>
      ) : stories.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-cream-500 bg-cream-50 py-20 text-center">
          <p className="font-display text-2xl font-medium text-forest-900">No rescue stories added yet</p>
          <p className="mt-2 text-sm text-charcoal-500">Click “New Rescue Story” to document your first real rescue case.</p>
          <button type="button" onClick={openNew} className="btn-primary mt-6">
            <Plus className="h-4 w-4" /> Add First Story
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {stories.map((s) => (
            <div key={s._id} className="overflow-hidden rounded-3xl border border-cream-400 bg-cream-50 shadow-card">
              <div className="relative aspect-[4/3] bg-cream-200">
                <img
                  src={s.afterImageUrl || s.beforeImageUrl || s.photos?.[0]?.url || '/images/work-rescue.jpg'}
                  alt={s.dogName}
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-3 top-3 flex gap-1.5">
                  <span className="rounded-full bg-forest-700 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-cream-50">
                    {s.status}
                  </span>
                  {s.isFeatured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-terracotta-500 px-2 py-0.5 text-[10px] font-semibold uppercase text-cream-50">
                      <Star className="h-3 w-3 fill-current" /> Featured
                    </span>
                  )}
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-display text-xl font-medium text-forest-900">{s.dogName}</h3>
                <p className="text-xs font-semibold text-terracotta-600">{s.medicalCondition}</p>
                <p className="mt-2 line-clamp-2 text-xs text-charcoal-600">{s.rescueDescription}</p>
                <p className="mt-3 text-[11px] text-charcoal-400">
                  {s.rescueDate ? formatDate(s.rescueDate) : 'Date not set'} {s.location ? `· ${s.location}` : ''}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-cream-300 pt-3">
                  <Link href={`/rescue-stories/${s.slug}`} target="_blank" className="inline-flex items-center gap-1 text-xs font-semibold text-forest-700 hover:underline">
                    View <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => openEdit(s)} className="rounded-lg p-1.5 text-forest-700 hover:bg-forest-50">
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => setDeleting(s)} className="rounded-lg p-1.5 text-red-600 hover:bg-red-50">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div onClick={() => setModalOpen(false)} className="absolute inset-0 bg-charcoal-900/60 backdrop-blur-sm" />
          <form
            onSubmit={handleSave}
            className="relative z-10 max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-cream-400 bg-cream-50 p-6 shadow-editorial space-y-5 sm:p-8"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-medium text-forest-900">
                {editing._id ? 'Edit Rescue Story' : 'Create Rescue Story'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-full p-1 hover:bg-cream-200">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-editorial">Dog&apos;s Name *</label>
                <input required className="input-editorial" value={editing.dogName} onChange={(e) => setEditing({ ...editing, dogName: e.target.value })} placeholder="e.g. Bruno" />
              </div>
              <div>
                <label className="label-editorial">Recovery Status</label>
                <select className="input-editorial" value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })}>
                  {RESCUE_STATUS_OPTIONS.map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
              </div>
              <div>
                <label className="label-editorial">Rescue Date</label>
                <input type="date" className="input-editorial" value={editing.rescueDate} onChange={(e) => setEditing({ ...editing, rescueDate: e.target.value })} />
              </div>
              <div>
                <label className="label-editorial">Rescue Location</label>
                <input className="input-editorial" value={editing.location} onChange={(e) => setEditing({ ...editing, location: e.target.value })} placeholder="Area / City" />
              </div>
            </div>

            <div>
              <label className="label-editorial">Medical Condition / Injury *</label>
              <input required className="input-editorial" value={editing.medicalCondition} onChange={(e) => setEditing({ ...editing, medicalCondition: e.target.value })} placeholder="e.g. Hind leg fracture & dehydration" />
            </div>

            <div>
              <label className="label-editorial">Short Card Summary</label>
              <input className="input-editorial" value={editing.shortSummary} onChange={(e) => setEditing({ ...editing, shortSummary: e.target.value })} placeholder="One-sentence summary shown on story cards" />
            </div>

            <div>
              <label className="label-editorial">Rescue Story *</label>
              <textarea required rows={3} className="input-editorial" value={editing.rescueDescription} onChange={(e) => setEditing({ ...editing, rescueDescription: e.target.value })} />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="label-editorial">Treatment Details</label>
                <textarea rows={3} className="input-editorial" value={editing.treatmentDetails} onChange={(e) => setEditing({ ...editing, treatmentDetails: e.target.value })} />
              </div>
              <div>
                <label className="label-editorial">Recovery Journey</label>
                <textarea rows={3} className="input-editorial" value={editing.recoveryJourney} onChange={(e) => setEditing({ ...editing, recoveryJourney: e.target.value })} />
              </div>
            </div>

            {/* Before & After uploads */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-2xl border border-cream-400 bg-cream-100/70 p-4">
              <div>
                <label className="label-editorial">Before Rescue Photo</label>
                <div className="flex gap-2">
                  <input className="input-editorial py-2 text-xs" value={editing.beforeImageUrl} onChange={(e) => setEditing({ ...editing, beforeImageUrl: e.target.value })} placeholder="Image URL" />
                  <label className="btn-secondary cursor-pointer px-3 py-2 text-xs shrink-0">
                    <Upload className="h-3.5 w-3.5" />
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => uploadSingle(e.target.files?.[0], 'beforeImageUrl')} />
                  </label>
                </div>
                {editing.beforeImageUrl && <img src={editing.beforeImageUrl} alt="Before" className="mt-2 h-28 w-full rounded-xl object-cover" />}
              </div>
              <div>
                <label className="label-editorial">After Recovery Photo</label>
                <div className="flex gap-2">
                  <input className="input-editorial py-2 text-xs" value={editing.afterImageUrl} onChange={(e) => setEditing({ ...editing, afterImageUrl: e.target.value })} placeholder="Image URL" />
                  <label className="btn-secondary cursor-pointer px-3 py-2 text-xs shrink-0">
                    <Upload className="h-3.5 w-3.5" />
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => uploadSingle(e.target.files?.[0], 'afterImageUrl')} />
                  </label>
                </div>
                {editing.afterImageUrl && <img src={editing.afterImageUrl} alt="After" className="mt-2 h-28 w-full rounded-xl object-cover" />}
              </div>
            </div>

            {/* Additional photos */}
            <div className="rounded-2xl border border-cream-400 bg-cream-100/70 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="label-editorial mb-0">Additional Gallery Photos ({editing.photos?.length || 0})</label>
                <label className="btn-secondary cursor-pointer py-1.5 text-xs">
                  <Upload className="h-3.5 w-3.5" /> {uploading === 'photos' ? 'Uploading...' : 'Add Photos'}
                  <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => uploadExtraPhotos(e.target.files)} />
                </label>
              </div>
              {editing.photos?.length > 0 && (
                <div className="flex flex-wrap gap-3">
                  {editing.photos.map((p, idx) => (
                    <div key={`${p.url}-${idx}`} className="relative h-20 w-20 overflow-hidden rounded-xl border border-cream-400">
                      <img src={p.url} alt="" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setEditing((prev) => ({ ...prev, photos: prev.photos.filter((_, i) => i !== idx) }))}
                        className="absolute right-1 top-1 rounded-full bg-red-600 p-0.5 text-white"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Videos */}
            <div className="rounded-2xl border border-cream-400 bg-cream-100/70 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="label-editorial mb-0">Rescue &amp; Recovery Videos ({editing.videos?.length || 0})</label>
                <label className="btn-secondary cursor-pointer py-1.5 text-xs">
                  <Upload className="h-3.5 w-3.5" /> {uploading === 'video' ? 'Uploading...' : 'Upload Video'}
                  <input type="file" accept="video/*" className="hidden" onChange={(e) => uploadStoryVideo(e.target.files?.[0])} />
                </label>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input className="input-editorial py-2 text-xs flex-1" placeholder="YouTube URL" value={newVideoUrl} onChange={(e) => setNewVideoUrl(e.target.value)} />
                <input className="input-editorial py-2 text-xs sm:w-44" placeholder="Video title" value={newVideoTitle} onChange={(e) => setNewVideoTitle(e.target.value)} />
                <button type="button" onClick={addYouTubeToStory} className="btn-secondary py-2 text-xs shrink-0">Add Link</button>
              </div>
              {editing.videos?.length > 0 && (
                <ul className="space-y-1.5 text-xs">
                  {editing.videos.map((v, idx) => (
                    <li key={idx} className="flex items-center justify-between rounded-xl bg-cream-50 px-3 py-2 border border-cream-300">
                      <span className="truncate">{v.title || v.url} ({v.type})</span>
                      <button type="button" onClick={() => setEditing((prev) => ({ ...prev, videos: prev.videos.filter((_, i) => i !== idx) }))} className="text-red-600"><X className="h-3.5 w-3.5" /></button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <label className="flex items-center gap-2 text-sm text-charcoal-700">
                <input type="checkbox" checked={editing.isFeatured} onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })} className="h-4 w-4 accent-terracotta-500" />
                Feature on Homepage
              </label>
              <label className="flex items-center gap-2 text-sm text-charcoal-700">
                <input type="checkbox" checked={editing.isPublished} onChange={(e) => setEditing({ ...editing, isPublished: e.target.checked })} className="h-4 w-4 accent-forest-700" />
                Published live
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary py-2.5 text-xs">Cancel</button>
              <button type="submit" disabled={saving || Boolean(uploading)} className="btn-primary py-2.5 text-xs">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save Rescue Story
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleting)}
        title="Delete rescue story?"
        description={`"${deleting?.dogName}" will be permanently removed from the website.`}
        loading={deleteBusy}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </AdminShell>
  );
}
