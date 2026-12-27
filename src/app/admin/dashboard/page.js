'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  Ambulance,
  ArrowRight,
  Cloud,
  Film,
  HardDrive,
  Image as ImageIcon,
  Inbox,
  LayoutGrid,
  Loader2,
  Mail,
  Plus,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { AdminShell } from '@/components/admin/AdminShell';
import { formatDate } from '@/lib/constants';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/admin/overview', { cache: 'no-store' });
        if (res.ok) {
          setData(await res.json());
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const stats = data?.stats || {};
  const cards = [
    { label: 'Total Rescue Stories', value: stats.totalStories ?? 0, sub: `${stats.publishedStories ?? 0} published`, icon: ShieldCheck, href: '/admin/stories', tone: 'bg-forest-700 text-cream-50' },
    { label: 'Uploaded Images', value: stats.totalImages ?? 0, sub: 'Gallery & sections', icon: ImageIcon, href: '/admin/media', tone: 'bg-terracotta-500 text-cream-50' },
    { label: 'Uploaded Videos', value: stats.totalVideos ?? 0, sub: 'Direct & YouTube', icon: Film, href: '/admin/videos', tone: 'bg-forest-600 text-cream-50' },
    { label: 'Published Sections', value: stats.publishedSections ?? 0, sub: `${stats.publishedWorkPillars ?? 0} work pillars active`, icon: LayoutGrid, href: '/admin/content', tone: 'bg-cream-300 text-forest-800' },
    { label: 'Volunteer Enquiries', value: stats.volunteerEnquiries ?? 0, sub: 'Community signups', icon: Users, href: '/admin/enquiries?type=volunteer', tone: 'bg-forest-100 text-forest-800' },
    { label: 'Contact Enquiries', value: stats.contactEnquiries ?? 0, sub: 'General messages', icon: Mail, href: '/admin/enquiries?type=contact', tone: 'bg-cream-300 text-charcoal-800' },
    { label: 'Rescue Requests', value: stats.rescueRequests ?? 0, sub: 'Urgent animal alerts', icon: Ambulance, href: '/admin/enquiries?type=rescue_request', tone: 'bg-terracotta-100 text-terracotta-800' },
    { label: 'Unread / New Enquiries', value: stats.newEnquiries ?? 0, sub: 'Needs attention', icon: Inbox, href: '/admin/enquiries?status=new', tone: 'bg-amber-100 text-amber-900' },
  ];

  return (
    <AdminShell
      title="Dashboard Overview"
      subtitle="Live summary of your foundation website, media library, and enquiries."
      actions={
        <>
          <Link href="/admin/stories" className="btn-secondary py-2 text-xs">
            <Plus className="h-3.5 w-3.5" /> New Story
          </Link>
          <Link href="/admin/videos" className="btn-primary py-2 text-xs">
            <Film className="h-3.5 w-3.5" /> Upload Video
          </Link>
        </>
      }
    >
      {loading ? (
        <div className="flex items-center justify-center py-24 text-charcoal-500">
          <Loader2 className="h-6 w-6 animate-spin text-terracotta-500" />
        </div>
      ) : (
        <div className="space-y-8">
          {/* Storage mode notice */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-cream-400 bg-cream-50 px-6 py-4 shadow-soft">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-forest-50 text-forest-700">
                {data?.storageProvider === 'cloudinary' ? (
                  <Cloud className="h-5 w-5" />
                ) : (
                  <HardDrive className="h-5 w-5" />
                )}
              </div>
              <div>
                <p className="text-sm font-semibold text-forest-900">
                  Media Storage:{' '}
                  {data?.storageProvider === 'cloudinary'
                    ? 'Cloudinary Cloud (Active)'
                    : 'Local Server Disk Storage (Chunked Uploads Ready)'}
                </p>
                <p className="text-xs text-charcoal-500">
                  {data?.storageProvider === 'cloudinary'
                    ? 'Large videos upload directly to Cloudinary with automatic optimization.'
                    : 'Add CLOUDINARY_* keys to your .env.local anytime to switch to cloud CDN delivery.'}
                </p>
              </div>
            </div>
            <Link href="/admin/content" className="btn-secondary py-2 text-xs">
              Edit Impact Stats
            </Link>
          </div>

          {/* KPI Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.label}
                  href={card.href}
                  className="group rounded-3xl border border-cream-400 bg-cream-50 p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-soft"
                >
                  <div className="flex items-center justify-between">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${card.tone}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <ArrowRight className="h-4 w-4 text-charcoal-300 transition group-hover:translate-x-0.5 group-hover:text-forest-700" />
                  </div>
                  <p className="mt-4 font-display text-3xl font-semibold text-forest-900 tabular-nums">
                    {card.value}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-charcoal-800">{card.label}</p>
                  <p className="text-xs text-charcoal-500">{card.sub}</p>
                </Link>
              );
            })}
          </div>

          {/* Lower split: Recent Enquiries + Recent Activity */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <section className="rounded-3xl border border-cream-400 bg-cream-50 p-6 shadow-card">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-medium text-forest-900">
                  Recent Enquiries
                </h2>
                <Link href="/admin/enquiries" className="text-xs font-semibold text-terracotta-600 hover:underline">
                  View All
                </Link>
              </div>
              {!data?.recentEnquiries?.length ? (
                <p className="py-10 text-center text-sm text-charcoal-500">
                  No volunteer, contact, donation, or rescue enquiries yet.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-cream-300">
                  {data.recentEnquiries.map((enq) => (
                    <li key={enq._id} className="flex items-start justify-between gap-3 py-3.5">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-forest-900">{enq.name}</p>
                        <p className="truncate text-xs text-charcoal-500">
                          {enq.type.replace('_', ' ')} · {enq.phone}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-xs text-charcoal-600">{enq.message}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="inline-block rounded-full bg-forest-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-forest-800">
                          {enq.status.replace('_', ' ')}
                        </span>
                        <p className="mt-1 text-[10px] text-charcoal-400">{formatDate(enq.createdAt)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-3xl border border-cream-400 bg-cream-50 p-6 shadow-card">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-terracotta-500" />
                <h2 className="font-display text-xl font-medium text-forest-900">
                  Recent Activities
                </h2>
              </div>
              {!data?.recentActivities?.length ? (
                <p className="py-10 text-center text-sm text-charcoal-500">
                  Actions you take (uploading media, publishing stories, editing content) will be logged here.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-cream-300">
                  {data.recentActivities.map((act) => (
                    <li key={act._id} className="flex items-start justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="text-sm text-charcoal-800">{act.summary}</p>
                        <p className="text-[11px] text-charcoal-500">
                          by {act.actorName} · {act.action}
                        </p>
                      </div>
                      <span className="shrink-0 text-[10px] text-charcoal-400">
                        {formatDate(act.createdAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
