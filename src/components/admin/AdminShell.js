'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ExternalLink,
  FileText,
  Film,
  FolderKanban,
  HeartHandshake,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  MessageSquareQuote,
  Share2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { useToast } from '@/components/ui/ToastProvider';

const NAV_ITEMS = [
  { href: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/content', label: 'Website Content', icon: FileText },
  { href: '/admin/work', label: 'Our Work Pillars', icon: HeartHandshake },
  { href: '/admin/media', label: 'Image Manager', icon: ImageIcon },
  { href: '/admin/videos', label: 'Video Manager', icon: Film },
  { href: '/admin/stories', label: 'Rescue Stories', icon: ShieldCheck },
  { href: '/admin/categories', label: 'Gallery Categories', icon: FolderKanban },
  { href: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { href: '/admin/enquiries', label: 'Enquiries', icon: Inbox },
  { href: '/admin/social', label: 'Social Media', icon: Share2 },
  { href: '/admin/users', label: 'Admin Accounts', icon: ShieldCheck, superOnly: true },
];

export function AdminShell({ title, subtitle, actions, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    let active = true;
    async function verify() {
      try {
        const res = await fetch('/api/auth/session', { cache: 'no-store' });
        const data = await res.json();
        if (!active) return;
        if (!data.authenticated) {
          router.replace('/admin/login');
          return;
        }
        setUser(data.user);
      } catch {
        if (active) router.replace('/admin/login');
      } finally {
        if (active) setChecking(false);
      }
    }
    verify();
    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    toast('Signed out safely.', 'info');
    router.replace('/admin/login');
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream-100">
        <div className="flex flex-col items-center gap-3 text-forest-800">
          <Loader2 className="h-7 w-7 animate-spin text-terracotta-500" />
          <p className="text-sm font-medium">Loading Admin Workspace...</p>
        </div>
      </div>
    );
  }

  const visibleNav = NAV_ITEMS.filter(
    (item) => !item.superOnly || user?.role === 'super_admin'
  );

  const SidebarContent = (
    <div className="flex h-full flex-col bg-forest-900 text-cream-100">
      <div className="flex items-center justify-between border-b border-cream-50/10 px-5 py-5">
        <Link href="/admin/dashboard" className="group">
          <Logo light />
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="rounded-lg p-1.5 text-cream-200/70 hover:bg-cream-50/10 lg:hidden"
          aria-label="Close menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
        {visibleNav.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-medium transition ${
                active
                  ? 'bg-terracotta-500 text-cream-50 shadow-soft'
                  : 'text-cream-200/80 hover:bg-cream-50/10 hover:text-cream-50'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-cream-50/10 p-4 space-y-3">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between rounded-2xl border border-cream-50/15 bg-cream-50/5 px-4 py-2.5 text-xs font-semibold text-cream-100 transition hover:bg-cream-50/10"
        >
          <span>View Public Website</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-cream-50">{user?.name}</p>
            <p className="truncate text-[10px] uppercase tracking-wider text-terracotta-300">
              {String(user?.role || 'admin').replace('_', ' ')}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cream-50/10 text-cream-100 transition hover:bg-red-500/80"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-cream-100">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{SidebarContent}</aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-charcoal-900/60 backdrop-blur-sm"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw]">{SidebarContent}</aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-cream-400/80 bg-cream-100/95 px-5 py-4 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-cream-400 bg-cream-50 text-forest-800 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-xl font-medium text-forest-900 sm:text-2xl">
                {title}
              </h1>
              {subtitle && <p className="text-xs text-charcoal-500 sm:text-sm">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
        </header>

        <main className="flex-1 p-5 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
