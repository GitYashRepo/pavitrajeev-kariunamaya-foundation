'use client';

import { useEffect, useState } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { useToast } from '@/components/ui/ToastProvider';

export default function AdminCategoriesPage() {
  const { toast } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', description: '', mediaTypeScope: 'all', order: 0 });
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState(null);

  async function load() {
    try {
      const res = await fetch('/api/admin/categories', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok) setCategories(data.categories || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Could not create category.', 'error');
        return;
      }
      toast('Category added!');
      setForm({ name: '', description: '', mediaTypeScope: 'all', order: categories.length + 1 });
      load();
    } finally {
      setCreating(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    const res = await fetch(`/api/admin/categories/${deleting._id}`, { method: 'DELETE' });
    if (res.ok) {
      toast('Category deleted.');
      setDeleting(null);
      load();
    }
  }

  return (
    <AdminShell
      title="Gallery Categories"
      subtitle="Create and organize categories used to filter images and videos across your website."
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form onSubmit={handleCreate} className="rounded-3xl border border-cream-400 bg-cream-50 p-6 shadow-card lg:col-span-4 space-y-4 h-fit">
          <h2 className="font-display text-xl font-medium text-forest-900">New Category</h2>
          <div>
            <label className="label-editorial">Category Name *</label>
            <input required className="input-editorial" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Winter Blanket Drives" />
          </div>
          <div>
            <label className="label-editorial">Description</label>
            <textarea rows={2} className="input-editorial" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <label className="label-editorial">Media Scope</label>
            <select className="input-editorial" value={form.mediaTypeScope} onChange={(e) => setForm({ ...form, mediaTypeScope: e.target.value })}>
              <option value="all">Images &amp; Videos</option>
              <option value="image">Images Only</option>
              <option value="video">Videos Only</option>
            </select>
          </div>
          <button type="submit" disabled={creating} className="btn-primary w-full justify-center py-2.5 text-xs">
            {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Create Category
          </button>
        </form>

        <div className="lg:col-span-8">
          {loading ? (
            <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-terracotta-500" /></div>
          ) : (
            <div className="space-y-3">
              {categories.map((cat) => (
                <div key={cat._id} className="flex items-center justify-between gap-4 rounded-2xl border border-cream-400 bg-cream-50 p-5 shadow-soft">
                  <div>
                    <h3 className="font-display text-lg font-medium text-forest-900">{cat.name}</h3>
                    <p className="text-xs text-charcoal-500">
                      slug: <code>{cat.slug}</code> · scope: {cat.mediaTypeScope}
                    </p>
                    {cat.description && <p className="mt-1 text-xs text-charcoal-600">{cat.description}</p>}
                  </div>
                  <button type="button" onClick={() => setDeleting(cat)} className="rounded-xl p-2 text-red-600 hover:bg-red-50">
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
        title="Delete category?"
        description={`"${deleting?.name}" will be removed from gallery filters. Existing uploaded media stays safe.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </AdminShell>
  );
}
