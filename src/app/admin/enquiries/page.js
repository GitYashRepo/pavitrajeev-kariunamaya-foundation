'use client';

import { useEffect, useState } from 'react';
import { Loader2, Mail, Phone, Search, Trash2, X } from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { useToast } from '@/components/ui/ToastProvider';
import { ENQUIRY_STATUSES, ENQUIRY_TYPES, formatDate } from '@/lib/constants';

export default function AdminEnquiriesPage() {
  const { toast } = useToast();
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [deleting, setDeleting] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (typeFilter !== 'all') qs.set('type', typeFilter);
      if (statusFilter !== 'all') qs.set('status', statusFilter);
      if (search.trim()) qs.set('q', search.trim());
      const res = await fetch(`/api/admin/enquiries?${qs.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      if (res.ok) setEnquiries(data.enquiries || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('type')) setTypeFilter(params.get('type'));
    if (params.get('status')) setStatusFilter(params.get('status'));
  }, []);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typeFilter, statusFilter]);

  async function updateEnquiry(id, patch) {
    const res = await fetch(`/api/admin/enquiries/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    const data = await res.json();
    if (res.ok) {
      toast('Enquiry updated.');
      setSelected(data.enquiry);
      load();
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    const res = await fetch(`/api/admin/enquiries/${deleting._id}`, { method: 'DELETE' });
    if (res.ok) {
      toast('Enquiry deleted.');
      setDeleting(null);
      if (selected?._id === deleting._id) setSelected(null);
      load();
    }
  }

  return (
    <AdminShell
      title="Enquiry Management"
      subtitle="Track volunteer registrations, general contact messages, donation pledges, and urgent animal rescue requests."
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-3 rounded-3xl border border-cream-400 bg-cream-50 p-4 shadow-soft">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
            <input
              className="input-editorial py-2 pl-10 text-xs"
              placeholder="Search name, phone, email, message..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && load()}
            />
          </div>
          <select className="input-editorial w-auto py-2 text-xs" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
            <option value="all">All Types</option>
            {ENQUIRY_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <select className="input-editorial w-auto py-2 text-xs" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            {ENQUIRY_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <button type="button" onClick={load} className="btn-secondary py-2 text-xs">Search</button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-terracotta-500" /></div>
        ) : enquiries.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-cream-500 bg-cream-50 py-16 text-center text-sm text-charcoal-500">
            No enquiries found for this filter.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-3xl border border-cream-400 bg-cream-50 shadow-card">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="border-b border-cream-300 bg-cream-200/50 text-[11px] font-semibold uppercase tracking-wider text-charcoal-600">
                <tr>
                  <th className="px-5 py-3.5">From</th>
                  <th className="px-5 py-3.5">Type</th>
                  <th className="px-5 py-3.5">Summary</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-300">
                {enquiries.map((enq) => (
                  <tr key={enq._id} className="hover:bg-cream-100/70 transition">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-forest-900">{enq.name}</p>
                      <p className="text-xs text-charcoal-500">{enq.phone}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                        enq.type === 'rescue_request' ? 'bg-terracotta-100 text-terracotta-800' : 'bg-cream-300 text-forest-800'
                      }`}>
                        {enq.type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="max-w-xs px-5 py-4">
                      <p className="line-clamp-1 text-xs text-charcoal-700">{enq.subject || enq.message}</p>
                    </td>
                    <td className="px-5 py-4">
                      <select
                        className="rounded-xl border border-cream-400 bg-white px-2.5 py-1 text-xs font-medium"
                        value={enq.status}
                        onChange={(e) => updateEnquiry(enq._id, { status: e.target.value })}
                      >
                        {ENQUIRY_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                    </td>
                    <td className="px-5 py-4 text-xs text-charcoal-500">{formatDate(enq.createdAt)}</td>
                    <td className="px-5 py-4 text-right">
                      <button type="button" onClick={() => setSelected(enq)} className="mr-2 text-xs font-semibold text-forest-700 hover:underline">
                        View
                      </button>
                      <button type="button" onClick={() => setDeleting(enq)} className="rounded-lg p-1.5 text-red-600 hover:bg-red-50">
                        <Trash2 className="h-4 w-4 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail modal */}
      {selected && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <div onClick={() => setSelected(null)} className="absolute inset-0 bg-charcoal-900/55 backdrop-blur-sm" />
          <div className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-cream-400 bg-cream-50 p-6 shadow-editorial space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-terracotta-600">
                  {selected.type.replace('_', ' ')}
                </p>
                <h3 className="mt-1 font-display text-2xl font-medium text-forest-900">{selected.name}</h3>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="rounded-full p-1 hover:bg-cream-200">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-4 text-sm text-charcoal-700">
              <a href={`tel:${selected.phone}`} className="inline-flex items-center gap-1.5 font-medium text-forest-700 hover:underline">
                <Phone className="h-4 w-4" /> {selected.phone}
              </a>
              {selected.email && (
                <a href={`mailto:${selected.email}`} className="inline-flex items-center gap-1.5 font-medium text-forest-700 hover:underline">
                  <Mail className="h-4 w-4" /> {selected.email}
                </a>
              )}
            </div>

            <div className="rounded-2xl border border-cream-400 bg-cream-100/70 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">Message</p>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-charcoal-800">{selected.message}</p>
            </div>

            {selected.metadata && Object.keys(selected.metadata).length > 0 && (
              <div className="rounded-2xl border border-cream-400 bg-white p-4 space-y-1.5 text-xs">
                <p className="font-semibold uppercase tracking-wider text-charcoal-500">Additional Details</p>
                {Object.entries(selected.metadata).map(([k, v]) =>
                  v ? (
                    <div key={k} className="flex justify-between gap-3">
                      <span className="capitalize text-charcoal-500">{k.replace(/([A-Z])/g, ' $1')}</span>
                      <span className="font-medium text-charcoal-800">{String(v)}</span>
                    </div>
                  ) : null
                )}
              </div>
            )}

            <div>
              <label className="label-editorial">Admin Follow-up Notes</label>
              <textarea
                rows={3}
                className="input-editorial"
                defaultValue={selected.adminNotes || ''}
                onBlur={(e) => updateEnquiry(selected._id, { adminNotes: e.target.value })}
                placeholder="Write internal notes here (auto-saves on blur)..."
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <select
                className="input-editorial w-auto py-2 text-xs"
                value={selected.status}
                onChange={(e) => updateEnquiry(selected._id, { status: e.target.value })}
              >
                {ENQUIRY_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
              <button type="button" onClick={() => setSelected(null)} className="btn-primary py-2 text-xs">
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleting)}
        title="Delete enquiry?"
        description={`Remove enquiry from "${deleting?.name}"?`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </AdminShell>
  );
}
