'use client';

import { useEffect, useState } from 'react';
import { Loader2, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { useToast } from '@/components/ui/ToastProvider';

export default function AdminUsersPage() {
  const { toast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'editor' });
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState(null);

  async function load() {
    try {
      const res = await fetch('/api/admin/users', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Only Super Administrators can manage admin accounts.');
        return;
      }
      setUsers(data.users || []);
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
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || 'Could not create user.', 'error');
        return;
      }
      toast('Team account created!');
      setForm({ name: '', email: '', password: '', role: 'editor' });
      load();
    } finally {
      setCreating(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    const res = await fetch(`/api/admin/users/${deleting._id}`, { method: 'DELETE' });
    const data = await res.json();
    if (res.ok) {
      toast('Account removed.');
      setDeleting(null);
      load();
    } else {
      toast(data.error || 'Could not delete account.', 'error');
    }
  }

  return (
    <AdminShell
      title="Admin Accounts & Roles"
      subtitle="Role-based access control for foundation team members (Super Admin only)."
    >
      {errorMsg ? (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          {errorMsg}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form onSubmit={handleCreate} className="rounded-3xl border border-cream-400 bg-cream-50 p-6 shadow-card lg:col-span-5 space-y-4 h-fit">
            <h2 className="font-display text-xl font-medium text-forest-900">Add Team Member</h2>
            <div>
              <label className="label-editorial">Full Name *</label>
              <input required className="input-editorial" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="label-editorial">Email *</label>
              <input type="email" required className="input-editorial" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="label-editorial">Temporary Password *</label>
              <input type="password" required minLength={8} className="input-editorial" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <div>
              <label className="label-editorial">Role</label>
              <select className="input-editorial" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="editor">Editor (stories, media, enquiries)</option>
                <option value="admin">Admin (full content &amp; media)</option>
                <option value="super_admin">Super Admin (includes accounts)</option>
              </select>
            </div>
            <button type="submit" disabled={creating} className="btn-primary w-full justify-center py-2.5 text-xs">
              {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Create Account
            </button>
          </form>

          <div className="lg:col-span-7">
            {loading ? (
              <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-terracotta-500" /></div>
            ) : (
              <div className="space-y-3">
                {users.map((u) => (
                  <div key={u._id} className="flex items-center justify-between gap-4 rounded-2xl border border-cream-400 bg-cream-50 p-5 shadow-soft">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-forest-700 text-cream-50">
                        <ShieldCheck className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-forest-900">{u.name}</p>
                        <p className="text-xs text-charcoal-500">{u.email}</p>
                        <span className="mt-1 inline-block rounded-full bg-terracotta-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-terracotta-800">
                          {u.role.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                    <button type="button" onClick={() => setDeleting(u)} className="rounded-xl p-2 text-red-600 hover:bg-red-50">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleting)}
        title="Remove admin account?"
        description={`"${deleting?.email}" will no longer be able to access the admin dashboard.`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </AdminShell>
  );
}
