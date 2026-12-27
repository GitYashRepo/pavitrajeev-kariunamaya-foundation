import Link from 'next/link';
import { ArrowLeft, PawPrint } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream-100 px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-forest-700 text-cream-50 shadow-editorial">
        <PawPrint className="h-8 w-8" />
      </div>
      <p className="mt-6 text-xs font-semibold uppercase tracking-[0.22em] text-terracotta-600">
        404 — Page Not Found
      </p>
      <h1 className="mt-3 font-display text-4xl font-medium text-forest-900 sm:text-5xl">
        We couldn’t find that page.
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-charcoal-600">
        Let’s guide you back home so you can continue exploring Pavitra Jeev Karunamaya Foundation.
      </p>
      <Link href="/" className="btn-primary mt-8">
        <ArrowLeft className="h-4 w-4" />
        Return Home
      </Link>
    </div>
  );
}
