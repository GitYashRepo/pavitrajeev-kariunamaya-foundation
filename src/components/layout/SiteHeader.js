'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Menu, X } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/mission', label: 'Mission' },
  { href: '/work', label: 'Our Work' },
  { href: '/rescue-stories', label: 'Stories' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/videos', label: 'Videos' },
  { href: '/volunteer', label: 'Volunteer' },
  { href: '/contact', label: 'Contact' },
];

export function SiteHeader({ overlayHero = false }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const useLight = overlayHero && !scrolled && !menuOpen;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          useLight
            ? 'bg-gradient-to-b from-charcoal-900/55 via-charcoal-900/20 to-transparent py-4'
            : 'border-b border-cream-400/70 bg-cream-100/92 py-3 shadow-soft backdrop-blur-lg'
        }`}
      >
        <div className="editorial-container flex items-center justify-between gap-4">
          <Link href="/" className="group shrink-0" aria-label="Pavitra Jeev Karunamaya Foundation Home">
            <Logo light={useLight} />
          </Link>

          <nav className="hidden items-center gap-1 xl:flex" aria-label="Main navigation">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors ${
                    useLight
                      ? active
                        ? 'bg-cream-50/20 text-cream-50'
                        : 'text-cream-50/85 hover:bg-cream-50/12 hover:text-cream-50'
                      : active
                      ? 'bg-forest-700/10 text-forest-800'
                      : 'text-charcoal-700 hover:bg-cream-300/70 hover:text-forest-800'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/donate"
              className="hidden sm:inline-flex items-center gap-2 rounded-full bg-terracotta-500 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-cream-50 shadow-soft transition-all duration-300 hover:bg-terracotta-600 hover:-translate-y-0.5"
            >
              <Heart className="h-3.5 w-3.5 fill-current" />
              Donate
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full xl:hidden transition ${
                useLight
                  ? 'bg-cream-50/15 text-cream-50 hover:bg-cream-50/25'
                  : 'bg-cream-300/80 text-forest-800 hover:bg-cream-400'
              }`}
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-x-0 top-[68px] z-40 max-h-[calc(100vh-68px)] overflow-y-auto border-b border-cream-400 bg-cream-100/98 px-6 pb-8 pt-4 shadow-editorial backdrop-blur-lg xl:hidden"
          >
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {NAV_LINKS.map((link) => {
                const active =
                  link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`rounded-2xl px-4 py-3 text-base font-medium transition ${
                      active
                        ? 'bg-forest-700 text-cream-50'
                        : 'text-charcoal-800 hover:bg-cream-300/70'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <Link href="/donate" className="btn-accent mt-4 w-full justify-center py-3.5">
                <Heart className="h-4 w-4 fill-current" />
                Donate / Support Us
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
