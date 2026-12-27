import Link from 'next/link';
import { Facebook, Heart, Instagram, Mail, MapPin, Phone, Youtube, ArrowUpRight } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';
import { safeUrl } from '@/lib/constants';

export function SiteFooter({ siteContent }) {
  const contact = siteContent?.contact || {};
  const social = siteContent?.socialLinks || {};
  const footer = siteContent?.footer || {};

  const instagramUrl = safeUrl(social.instagram);
  const facebookUrl = safeUrl(social.facebook);
  const youtubeUrl = safeUrl(social.youtube);

  return (
    <footer className="mt-auto bg-forest-900 text-cream-100">
      {/* Top compassionate band */}
      <div className="border-b border-cream-50/10">
        <div className="editorial-container flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-terracotta-300">
              Stand With Us
            </p>
            <h2 className="mt-2 font-display text-2xl font-medium leading-tight text-cream-50 sm:text-3xl">
              Kindness saves lives when we show up together.
            </h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/donate" className="btn-accent">
              <Heart className="h-4 w-4 fill-current" />
              Donate Now
            </Link>
            <Link href="/volunteer" className="btn-ghost-light">
              Become a Volunteer
            </Link>
          </div>
        </div>
      </div>

      {/* Main footer columns */}
      <div className="editorial-container grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Link href="/" className="group inline-block">
            <Logo light />
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream-200/75">
            {footer.description ||
              'Pavitra Jeev Karunamaya Foundation is dedicated to rescuing, treating, feeding, sheltering, and protecting stray dogs and vulnerable animals with compassion and transparency.'}
          </p>
          {footer.registrationNote && (
            <p className="mt-3 text-xs text-cream-300/60">{footer.registrationNote}</p>
          )}

          {/* Social links */}
          <div className="mt-6 flex items-center gap-3">
            {instagramUrl ? (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-cream-50/15 bg-cream-50/5 text-cream-100 transition hover:border-terracotta-400 hover:bg-terracotta-500"
              >
                <Instagram className="h-4 w-4" />
              </a>
            ) : (
              <span
                title="Instagram link can be added in Admin Dashboard"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-cream-50/10 text-cream-200/35"
              >
                <Instagram className="h-4 w-4" />
              </span>
            )}
            {facebookUrl ? (
              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-cream-50/15 bg-cream-50/5 text-cream-100 transition hover:border-terracotta-400 hover:bg-terracotta-500"
              >
                <Facebook className="h-4 w-4" />
              </a>
            ) : (
              <span
                title="Facebook link can be added in Admin Dashboard"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-cream-50/10 text-cream-200/35"
              >
                <Facebook className="h-4 w-4" />
              </span>
            )}
            {youtubeUrl ? (
              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-cream-50/15 bg-cream-50/5 text-cream-100 transition hover:border-terracotta-400 hover:bg-terracotta-500"
              >
                <Youtube className="h-4 w-4" />
              </a>
            ) : (
              <span
                title="YouTube link can be added in Admin Dashboard"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-cream-50/10 text-cream-200/35"
              >
                <Youtube className="h-4 w-4" />
              </span>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta-300">
            Explore
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-cream-200/80">
            <li><Link href="/about" className="transition hover:text-cream-50">About Us</Link></li>
            <li><Link href="/mission" className="transition hover:text-cream-50">Mission &amp; Vision</Link></li>
            <li><Link href="/work" className="transition hover:text-cream-50">Our Work</Link></li>
            <li><Link href="/rescue-stories" className="transition hover:text-cream-50">Rescue Stories</Link></li>
            <li><Link href="/gallery" className="transition hover:text-cream-50">Media Gallery</Link></li>
            <li><Link href="/videos" className="transition hover:text-cream-50">Videos</Link></li>
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta-300">
            Get Involved
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-cream-200/80">
            <li><Link href="/donate" className="transition hover:text-cream-50">Donate / Support</Link></li>
            <li><Link href="/volunteer" className="transition hover:text-cream-50">Become a Volunteer</Link></li>
            <li><Link href="/contact?tab=rescue" className="transition hover:text-cream-50">Report a Rescue</Link></li>
            <li><Link href="/contact" className="transition hover:text-cream-50">Contact Us</Link></li>
            <li>
              <Link
                href="/admin/login"
                className="inline-flex items-center gap-1 text-cream-300/65 transition hover:text-cream-50"
              >
                Admin Portal
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta-300">
            Reach Our Team
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-cream-200/80">
            {(contact.rescueHelpline || contact.phone) && (
              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-terracotta-300" />
                <div>
                  {contact.rescueHelpline && (
                    <a href={`tel:${contact.rescueHelpline}`} className="block font-medium text-cream-50 hover:underline">
                      {contact.rescueHelpline} <span className="text-xs font-normal text-cream-300/70">(Rescue Helpline)</span>
                    </a>
                  )}
                  {contact.phone && contact.phone !== contact.rescueHelpline && (
                    <a href={`tel:${contact.phone}`} className="block hover:text-cream-50">
                      {contact.phone}
                    </a>
                  )}
                </div>
              </li>
            )}
            {contact.email && (
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-terracotta-300" />
                <a href={`mailto:${contact.email}`} className="break-all hover:text-cream-50">
                  {contact.email}
                </a>
              </li>
            )}
            {(contact.address || contact.city || contact.state) && (
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-terracotta-300" />
                <span>
                  {[contact.address, contact.city, contact.state].filter(Boolean).join(', ')}
                </span>
              </li>
            )}
            {!contact.email && !contact.phone && !contact.rescueHelpline && !contact.address && (
              <li className="text-cream-200/65">
                Use our{' '}
                <Link href="/contact" className="underline decoration-terracotta-400 underline-offset-4 hover:text-cream-50">
                  Contact page
                </Link>{' '}
                to send a message, volunteer enquiry, or emergency rescue request.
              </li>
            )}
          </ul>
        </div>
      </div>

      {/* Bottom legal bar */}
      <div className="border-t border-cream-50/10">
        <div className="editorial-container flex flex-col items-center justify-between gap-4 py-6 text-xs text-cream-300/65 sm:flex-row">
          <p>{footer.copyright || '© 2026 Pavitra Jeev Karunamaya Foundation. All rights reserved.'}</p>
          <div className="flex items-center gap-5">
            <Link href="/privacy-policy" className="transition hover:text-cream-50">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition hover:text-cream-50">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
