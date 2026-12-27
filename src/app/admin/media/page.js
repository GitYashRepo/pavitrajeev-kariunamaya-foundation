'use client';

import { useEffect, useState } from 'react';
import {
  Check,
  Edit3,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { useToast } from '@/components/ui/ToastProvider';
import { uploadImageWithProgress } from '@/lib/adminUpload';
import { WEBSITE_SECTIONS, formatFileSize } from '@/lib/constants';

export default function AdminMediaPage() {
  const { toast } = useToast();
  const [images, setImages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterCat, setFilterCat] = useState('all');
  const [filterSection, setFilterSection] = useState('all');
  const [dragging, setDragging] = useState(false);

  // Upload queue with live previews
  const [queue, setQueue] = useState([]);
  const [batchCategory, setBatchCategory] = useState('rescue-operations');
  const [batchSection, setBatchSection] = useState('photo_gallery');
  const [uploading, setUploading] = useState(false);

  // Edit modal & delete modal
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  async function loadAll() {
    try {
      const [mediaRes, catRes] = await Promise.all([
        fetch('/api/admin/media?mediaType=image', { cache: 'no-store' }),
        fetch('/api/admin/categories', { cache: 'no-store' }),
      ]);
      const mediaData = await mediaRes.json();
      const catData = await catRes.json();
      if (mediaRes.ok) setImages(mediaData.items || []);
      if (catRes.ok) setCategories(catData.categories || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  function addFiles(fileList) {
    const incoming = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (!incoming.length) {
      toast('Please select valid image files (JPG, PNG, WebP, AVIF, GIF).', 'error');
      return;
    }
    const items = incoming.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      previewUrl: URL.createObjectURL(file),
      title: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
      description: '',
      category: batchCategory,
      websiteSection: batchSection,
      progress: 0,
      status: 'pending',
    }));
    setQueue((prev) => [...prev, ...items]);
  }

  async function handlePublishQueue() {
    if (!queue.length) return;
    setUploading(true);
    let successCount = 0;

    for (const qItem of queue) {
      if (qItem.status === 'done') continue;
      setQueue((prev) => prev.map((x) => (x.id === qItem.id ? { ...x, status: 'uploading' } : x)));
      try {
        await uploadImageWithProgress({
          file: qItem.file,
          title: qItem.title,
          description: qItem.description,
          category: qItem.category || batchCategory,
          websiteSection: qItem.websiteSection || batchSection,
          isPublished: true,
          onProgress: (pct) => {
            setQueue((prev) => prev.map((x) => (x.id === qItem.id ? { ...x, progress: pct } : x)));
          },
        });
        setQueue((prev) => prev.map((x) => (x.id === qItem.id ? { ...x, status: 'done', progress: 100 } : x)));
        successCount += 1;
      } catch (err) {
        setQueue((prev) => prev.map((x) => (x.id === qItem.id ? { ...x, status: 'error', error: err.message } : x)));
        toast(err?.message || `Failed uploading ${qItem.title}`, 'error');
      }
    }

    setUploading(false);
    if (successCount > 0) {
      toast(`Uploaded and published ${successCount} image${successCount > 1 ? 's' : ''}!`);
      setQueue((prev) => prev.filter((x) => x.status !== 'done'));
      await loadAll();
    }
  }

  async function togglePublished(item) {
    const res = await fetch(`/api/admin/media/${item._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublished: !item.isPublished }),
    });
    if (res.ok) {
      toast(item.isPublished ? 'Image hidden from public site.' : 'Image published live.');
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
        altText: editing.altText,
        category: editing.category,
        websiteSection: editing.websiteSection,
        isPublished: editing.isPublished,
        isFeatured: editing.isFeatured,
      }),
    });
    if (res.ok) {
      toast('Image details updated.');
      setEditing(null);
      loadAll();
    } else {
      const data = await res.json();
      toast(data.error || 'Could not update image.', 'error');
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      const res = await fetch(`/api/admin/media/${deleting._id}`, { method: 'DELETE' });
      if (res.ok) {
        toast('Image deleted permanently.');
        setDeleting(null);
        loadAll();
      } else {
        toast('Could not delete image.', 'error');
      }
    } finally {
      setDeleteBusy(false);
    }
  }

  const filtered = images.filter((img) => {
    if (filterCat !== 'all' && img.category !== filterCat) return false;
    if (filterSection !== 'all' && img.websiteSection !== filterSection) return false;
    return true;
  });

  return (
    <AdminShell
      title="Image Upload Management"
      subtitle="Drag & drop multiple images, preview before publishing, categorize, and control website placement."
    >
      <div className="space-y-8">
        {/* Drag & drop zone */}
        <div className="rounded-3xl border border-cream-400 bg-cream-50 p-6 shadow-card">
          <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-editorial">Default Category</label>
              <select
                className="input-editorial"
                value={batchCategory}
                onChange={(e) => setBatchCategory(e.target.value)}
              >
                {categories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-editorial">Website Placement Section</label>
              <select
                className="input-editorial"
                value={batchSection}
                onChange={(e) => setBatchSection(e.target.value)}
              >
                {WEBSITE_SECTIONS.map((sec) => (
                  <option key={sec.value} value={sec.value}>
                    {sec.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              addFiles(e.dataTransfer.files);
            }}
            className={`flex flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-12 text-center transition ${
              dragging
                ? 'border-terracotta-500 bg-terracotta-50'
                : 'border-cream-500 bg-cream-100/70 hover:border-forest-600/50'
            }`}
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-700 text-cream-50">
              <UploadCloud className="h-7 w-7" />
            </div>
            <p className="mt-4 font-display text-lg font-medium text-forest-900">
              Drag &amp; drop multiple images here
            </p>
            <p className="mt-1 text-xs text-charcoal-500">
              JPG, PNG, WebP, AVIF, or GIF · up to 15 MB each
            </p>
            <label className="btn-primary mt-5 cursor-pointer py-2.5 text-xs">
              <ImagePlus className="h-4 w-4" />
              Browse Images
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => addFiles(e.target.files)}
              />
            </label>
          </div>

          {/* Pending Preview Queue */}
          {queue.length > 0 && (
            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-forest-900">
                  Preview Before Publishing ({queue.length})
                </p>
                <button
                  type="button"
                  onClick={handlePublishQueue}
                  disabled={uploading}
                  className="btn-accent py-2 text-xs"
                >
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  Upload &amp; Publish All
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {queue.map((q) => (
                  <div key={q.id} className="flex gap-4 rounded-2xl border border-cream-400 bg-cream-100/70 p-3">
                    <img src={q.previewUrl} alt="" className="h-24 w-24 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex items-start gap-2">
                        <input
                          className="input-editorial py-1.5 text-xs"
                          value={q.title}
                          onChange={(e) =>
                            setQueue((prev) => prev.map((x) => (x.id === q.id ? { ...x, title: e.target.value } : x)))
                          }
                          placeholder="Image title"
                        />
                        <button
                          type="button"
                          onClick={() => setQueue((prev) => prev.filter((x) => x.id !== q.id))}
                          className="rounded-lg p-1 text-charcoal-400 hover:text-red-600"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      <input
                        className="input-editorial py-1.5 text-xs"
                        value={q.description}
                        onChange={(e) =>
                          setQueue((prev) =>
                            prev.map((x) => (x.id === q.id ? { ...x, description: e.target.value } : x))
                          )
                        }
                        placeholder="Short description (optional)"
                      />
                      <div className="flex items-center justify-between text-[11px] text-charcoal-500">
                        <span>{formatFileSize(q.file.size)}</span>
                        <span>{q.status === 'uploading' ? `${q.progress}%` : q.status}</span>
                      </div>
                      {q.status === 'uploading' && (
                        <div className="h-1.5 overflow-hidden rounded-full bg-cream-300">
                          <div className="h-full bg-forest-700 transition-all" style={{ width: `${q.progress}%` }} />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Library filters */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-sm font-semibold text-forest-900">
            Uploaded Library ({filtered.length})
          </p>
          <div className="flex flex-wrap gap-3">
            <select
              className="input-editorial w-auto py-2 text-xs"
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
            <select
              className="input-editorial w-auto py-2 text-xs"
              value={filterSection}
              onChange={(e) => setFilterSection(e.target.value)}
            >
              <option value="all">All Sections</option>
              {WEBSITE_SECTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-terracotta-500" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-cream-500 bg-cream-50 py-16 text-center text-sm text-charcoal-500">
            No images match this filter yet. Drag &amp; drop photos above to publish them instantly.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((img) => (
              <div
                key={img._id}
                className="overflow-hidden rounded-3xl border border-cream-400 bg-cream-50 shadow-card"
              >
                <div className="relative aspect-[4/3] bg-cream-200">
                  <img src={img.url} alt={img.title} className="h-full w-full object-cover" />
                  <span
                    className={`absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                      img.isPublished ? 'bg-forest-700 text-cream-50' : 'bg-charcoal-700 text-cream-100'
                    }`}
                  >
                    {img.isPublished ? 'Published' : 'Hidden'}
                  </span>
                </div>
                <div className="p-4">
                  <p className="truncate font-display text-base font-medium text-forest-900">
                    {img.title}
                  </p>
                  <p className="mt-1 text-[11px] uppercase tracking-wider text-terracotta-600">
                    {img.category} · {img.websiteSection.replace(/_/g, ' ')}
                  </p>
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-cream-300 pt-3">
                    <button
                      type="button"
                      onClick={() => togglePublished(img)}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-charcoal-700 hover:bg-cream-200"
                    >
                      {img.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      {img.isPublished ? 'Hide' : 'Publish'}
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setEditing({ ...img })}
                        className="rounded-lg p-1.5 text-forest-700 hover:bg-forest-50"
                        title="Edit details"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(img)}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                        title="Delete image"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div onClick={() => setEditing(null)} className="absolute inset-0 bg-charcoal-900/55 backdrop-blur-sm" />
          <form
            onSubmit={saveEdit}
            className="relative z-10 w-full max-w-lg rounded-3xl border border-cream-400 bg-cream-50 p-6 shadow-editorial space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-medium text-forest-900">Edit Image Details</h3>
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
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
            <label className="flex items-center gap-2 text-sm text-charcoal-700">
              <input type="checkbox" checked={editing.isPublished} onChange={(e) => setEditing({ ...editing, isPublished: e.target.checked })} className="h-4 w-4 accent-forest-700" />
              Published on public website
            </label>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="btn-secondary py-2 text-xs">Cancel</button>
              <button type="submit" className="btn-primary py-2 text-xs">Save Changes</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleting)}
        title="Delete image permanently?"
        description={`"${deleting?.title}" will be removed from both the media library and storage.`}
        loading={deleteBusy}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </AdminShell>
  );
}
