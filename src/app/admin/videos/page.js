'use client';

import { useEffect, useState } from 'react';
import {
  Edit3,
  Eye,
  EyeOff,
  Film,
  Loader2,
  Play,
  Trash2,
  Upload,
  X,
  Youtube,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { VideoModal } from '@/components/ui/VideoModal';
import { useToast } from '@/components/ui/ToastProvider';
import { uploadImageWithProgress, uploadVideoSmart } from '@/lib/adminUpload';
import { WEBSITE_SECTIONS, formatFileSize } from '@/lib/constants';
import { getYouTubeThumbnailUrl } from '@/lib/youtube';

export default function AdminVideosPage() {
  const { toast } = useToast();
  const [videos, setVideos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState('upload'); // 'upload' | 'youtube'
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress] = useState(0);

  const [videoFile, setVideoFile] = useState(null);
  const [thumbFile, setThumbFile] = useState(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    youtubeUrl: '',
    thumbnailUrl: '',
    category: 'rescue-operations',
    websiteSection: 'video_gallery',
    isPublished: true,
    isFeatured: false,
  });

  const [previewVideo, setPreviewVideo] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  async function loadAll() {
    try {
      const [vidRes, catRes] = await Promise.all([
        fetch('/api/admin/media?mediaType=video', { cache: 'no-store' }),
        fetch('/api/admin/categories', { cache: 'no-store' }),
      ]);
      const vidData = await vidRes.json();
      const catData = await catRes.json();
      if (vidRes.ok) setVideos(vidData.items || []);
      if (catRes.ok) setCategories(catData.categories || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleAddVideo(e) {
    e.preventDefault();
    setSubmitting(true);
    setProgress(0);
    try {
      let finalThumbUrl = form.thumbnailUrl;
      if (thumbFile) {
        const thumbRes = await uploadImageWithProgress({
          file: thumbFile,
          title: `${form.title} thumbnail`,
          registerInLibrary: false,
        });
        finalThumbUrl = thumbRes.asset?.url || '';
      }

      if (mode === 'youtube') {
        const res = await fetch('/api/admin/media', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sourceType: 'youtube',
            title: form.title,
            description: form.description,
            youtubeUrl: form.youtubeUrl,
            thumbnailUrl: finalThumbUrl,
            category: form.category,
            websiteSection: form.websiteSection,
            isPublished: form.isPublished,
            isFeatured: form.isFeatured,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not add YouTube video.');
        toast('YouTube video added successfully!');
      } else {
        if (!videoFile) throw new Error('Please choose a video file from your computer.');
        await uploadVideoSmart({
          file: videoFile,
          title: form.title || videoFile.name.replace(/\.[^.]+$/, ''),
          description: form.description,
          category: form.category,
          websiteSection: form.websiteSection,
          thumbnailUrl: finalThumbUrl,
          isPublished: form.isPublished,
          isFeatured: form.isFeatured,
          onProgress: setProgress,
        });
        toast('Video uploaded and published successfully!');
      }

      setVideoFile(null);
      setThumbFile(null);
      setProgress(0);
      setForm({
        title: '',
        description: '',
        youtubeUrl: '',
        thumbnailUrl: '',
        category: 'rescue-operations',
        websiteSection: 'video_gallery',
        isPublished: true,
        isFeatured: false,
      });
      await loadAll();
    } catch (err) {
      toast(err?.message || 'Video submission failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function togglePublished(item) {
    const res = await fetch(`/api/admin/media/${item._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublished: !item.isPublished }),
    });
    if (res.ok) {
      toast(item.isPublished ? 'Video unpublished.' : 'Video published live!');
      loadAll();
    }
  }

  async function saveEdit(e) {
    e.preventDefault();
    const res = await fetch(`/api/admin/media/${editing._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: editing.title,
        description: editing.description,
        category: editing.category,
        websiteSection: editing.websiteSection,
        isPublished: editing.isPublished,
        isFeatured: editing.isFeatured,
      }),
    });
    if (res.ok) {
      toast('Video updated.');
      setEditing(null);
      loadAll();
    } else {
      toast('Failed to update video.', 'error');
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      const res = await fetch(`/api/admin/media/${deleting._id}`, { method: 'DELETE' });
      if (res.ok) {
        toast('Video deleted.');
        setDeleting(null);
        loadAll();
      }
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <AdminShell
      title="Video Upload Management"
      subtitle="Upload rescue videos directly from your computer (chunked) or add YouTube video links and choose exactly where they appear."
    >
      <div className="space-y-8">
        <div className="rounded-3xl border border-cream-400 bg-cream-50 p-6 shadow-card sm:p-8">
          <div className="mb-6 inline-flex rounded-full bg-cream-200 p-1.5">
            <button
              type="button"
              onClick={() => setMode('upload')}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition ${
                mode === 'upload' ? 'bg-forest-700 text-cream-50 shadow-soft' : 'text-charcoal-600'
              }`}
            >
              <Upload className="h-3.5 w-3.5" />
              Direct Video Upload
            </button>
            <button
              type="button"
              onClick={() => setMode('youtube')}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold transition ${
                mode === 'youtube' ? 'bg-terracotta-500 text-cream-50 shadow-soft' : 'text-charcoal-600'
              }`}
            >
              <Youtube className="h-3.5 w-3.5" />
              YouTube Video Link
            </button>
          </div>

          <form onSubmit={handleAddVideo} className="space-y-5">
            {mode === 'upload' ? (
              <div className="rounded-2xl border-2 border-dashed border-cream-500 bg-cream-100/70 p-6 text-center">
                <Film className="mx-auto h-8 w-8 text-forest-700" />
                <p className="mt-2 text-sm font-medium text-forest-900">
                  {videoFile ? `${videoFile.name} (${formatFileSize(videoFile.size)})` : 'Choose an MP4, WebM, MOV, or OGG video (up to 250 MB)'}
                </p>
                <p className="mt-1 text-xs text-charcoal-500">
                  Uploaded reliably in chunks (or straight to Cloudinary when configured).
                </p>
                <label className="btn-secondary mt-4 cursor-pointer py-2 text-xs">
                  Select Video File
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime,video/ogg,video/x-m4v"
                    className="hidden"
                    onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
            ) : (
              <div>
                <label className="label-editorial">YouTube URL *</label>
                <input
                  type="url"
                  required
                  value={form.youtubeUrl}
                  onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
                  placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                  className="input-editorial"
                />
                {form.youtubeUrl && getYouTubeThumbnailUrl(form.youtubeUrl) && (
                  <img
                    src={getYouTubeThumbnailUrl(form.youtubeUrl)}
                    alt="YouTube thumbnail preview"
                    className="mt-3 max-h-40 rounded-2xl border border-cream-400"
                  />
                )}
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="label-editorial">Video Title *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Evening Feeding Drive Update"
                  className="input-editorial"
                />
              </div>
              <div>
                <label className="label-editorial">Custom Thumbnail (Optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setThumbFile(e.target.files?.[0] || null)}
                  className="input-editorial py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="label-editorial">Description</label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Tell visitors what happens in this video..."
                className="input-editorial"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="label-editorial">Category</label>
                <select
                  className="input-editorial"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {categories.map((cat) => (
                    <option key={cat.slug} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label-editorial">Where Should This Video Appear?</label>
                <select
                  className="input-editorial"
                  value={form.websiteSection}
                  onChange={(e) => setForm({ ...form, websiteSection: e.target.value })}
                >
                  {WEBSITE_SECTIONS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {submitting && mode === 'upload' && (
              <div className="space-y-1.5">
                <div className="h-2.5 overflow-hidden rounded-full bg-cream-300">
                  <div className="h-full bg-terracotta-500 transition-all duration-200" style={{ width: `${progress}%` }} />
                </div>
                <p className="text-xs font-medium text-forest-800">Uploading video... {progress}%</p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <label className="flex items-center gap-2 text-sm text-charcoal-700">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                  className="h-4 w-4 accent-forest-700"
                />
                Publish immediately on website
              </label>
              <button type="submit" disabled={submitting} className="btn-primary py-3 text-xs">
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : mode === 'upload' ? <Upload className="h-4 w-4" /> : <Youtube className="h-4 w-4" />}
                {submitting ? 'Processing...' : mode === 'upload' ? 'Upload Video' : 'Add YouTube Video'}
              </button>
            </div>
          </form>
        </div>

        {/* Video library */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-terracotta-500" />
          </div>
        ) : videos.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-cream-500 bg-cream-50 py-16 text-center text-sm text-charcoal-500">
            No videos uploaded yet. Upload a rescue video or add a YouTube link above!
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {videos.map((v) => {
              const isYT = v.sourceType === 'youtube';
              const thumb = v.thumbnailUrl || (isYT ? getYouTubeThumbnailUrl(v.publicId || v.url) : '');
              return (
                <div key={v._id} className="overflow-hidden rounded-3xl border border-cream-400 bg-cream-50 shadow-card">
                  <button
                    type="button"
                    onClick={() => setPreviewVideo(v)}
                    className="group relative block aspect-video w-full overflow-hidden bg-forest-900"
                  >
                    {thumb ? (
                      <img src={thumb} alt={v.title} className="h-full w-full object-cover opacity-85 group-hover:opacity-100" />
                    ) : (
                      <video src={`${v.url}#t=0.5`} preload="metadata" muted className="h-full w-full object-cover opacity-80" />
                    )}
                    <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-cream-50/90 text-forest-800 shadow">
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    </span>
                    <span className="absolute left-3 top-3 rounded-full bg-charcoal-900/75 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-cream-50">
                      {isYT ? 'YouTube' : 'Uploaded'}
                    </span>
                  </button>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-base font-medium text-forest-900">{v.title}</h3>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                          v.isPublished ? 'bg-forest-100 text-forest-800' : 'bg-charcoal-100 text-charcoal-600'
                        }`}
                      >
                        {v.isPublished ? 'Live' : 'Draft'}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] uppercase tracking-wider text-terracotta-600">
                      {v.category} · {v.websiteSection.replace(/_/g, ' ')}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-cream-300 pt-3">
                      <button
                        type="button"
                        onClick={() => togglePublished(v)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-charcoal-700 hover:bg-cream-200"
                      >
                        {v.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        {v.isPublished ? 'Unpublish' : 'Publish'}
                      </button>
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={() => setEditing({ ...v })} className="rounded-lg p-1.5 text-forest-700 hover:bg-forest-50">
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button type="button" onClick={() => setDeleting(v)} className="rounded-lg p-1.5 text-red-600 hover:bg-red-50">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <VideoModal video={previewVideo} onClose={() => setPreviewVideo(null)} />

      {editing && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div onClick={() => setEditing(null)} className="absolute inset-0 bg-charcoal-900/55 backdrop-blur-sm" />
          <form onSubmit={saveEdit} className="relative z-10 w-full max-w-lg rounded-3xl border border-cream-400 bg-cream-50 p-6 shadow-editorial space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-medium text-forest-900">Edit Video Details</h3>
              <button type="button" onClick={() => setEditing(null)} className="rounded-full p-1 hover:bg-cream-200">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div>
              <label className="label-editorial">Title</label>
              <input className="input-editorial" required value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            </div>
            <div>
              <label className="label-editorial">Description</label>
              <textarea rows={2} className="input-editorial" value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label-editorial">Category</label>
                <select className="input-editorial" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                  {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label-editorial">Display Section</label>
                <select className="input-editorial" value={editing.websiteSection} onChange={(e) => setEditing({ ...editing, websiteSection: e.target.value })}>
                  {WEBSITE_SECTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="btn-secondary py-2 text-xs">Cancel</button>
              <button type="submit" className="btn-primary py-2 text-xs">Save Changes</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleting)}
        title="Delete video?"
        description={`"${deleting?.title}" will be permanently removed from the website.`}
        loading={deleteBusy}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </AdminShell>
  );
}
