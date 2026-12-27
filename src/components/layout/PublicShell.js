import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';

export function PublicShell({ siteContent, overlayHero = false, children }) {
  return (
    <div className="flex min-h-screen flex-col bg-cream-100">
      <SiteHeader overlayHero={overlayHero} />
      <main className="flex-1">{children}</main>
      <SiteFooter siteContent={siteContent} />
    </div>
  );
}
