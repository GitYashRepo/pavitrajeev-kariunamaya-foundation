import './globals.css';
import { ToastProvider } from '@/components/ui/ToastProvider';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Pavitra Jeev Karunamaya Foundation — Dog Rescue & Animal Welfare',
    template: '%s | Pavitra Jeev Karunamaya Foundation',
  },
  description:
    'Pavitra Jeev Karunamaya Foundation rescues, treats, feeds, shelters, and protects stray dogs and vulnerable animals with compassion, transparency, and veterinary care.',
  openGraph: {
    title: 'Pavitra Jeev Karunamaya Foundation — Every Life Deserves a Second Chance',
    description:
      'Dedicated to rescuing, treating, feeding, sheltering, and protecting stray dogs and other animals.',
    type: 'website',
    locale: 'en_IN',
    siteName: 'Pavitra Jeev Karunamaya Foundation',
    images: [{ url: '/images/mission-sanctuary.jpg', width: 1200, height: 675, alt: 'Pavitra Jeev Karunamaya Foundation' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Pavitra Jeev Karunamaya Foundation',
    description: 'Every Life Deserves a Second Chance. Rescuing, treating, feeding, and protecting stray dogs.',
    images: ['/images/mission-sanctuary.jpg'],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,400;1,9..144,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans bg-cream-100 text-charcoal-800 antialiased min-h-screen flex flex-col">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
