import Link from 'next/link';
import { ArrowRight, Calendar, MapPin, Sparkles } from 'lucide-react';
import { formatDate } from '@/lib/constants';

const STATUS_TONES = {
  Rescued: 'bg-terracotta-100 text-terracotta-700',
  'In Treatment': 'bg-amber-100 text-amber-800',
  Recovering: 'bg-sky-100 text-sky-800',
  Recovered: 'bg-forest-100 text-forest-800',
  Adopted: 'bg-emerald-100 text-emerald-800',
  'In Sanctuary': 'bg-cream-300 text-forest-800',
};

export function StoryCard({ story }) {
  const coverImage =
    story.afterImageUrl ||
    story.beforeImageUrl ||
    story.photos?.[0]?.url ||
    '/images/work-rescue.jpg';
  const hasBeforeAfter = Boolean(story.beforeImageUrl && story.afterImageUrl);
  const badgeTone = STATUS_TONES[story.status] || 'bg-forest-100 text-forest-800';

  return (
    <Link
      href={`/rescue-stories/${story.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-cream-400/70 bg-cream-50 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-editorial"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-cream-200">
        <img
          src={coverImage}
          alt={story.dogName}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/45 via-transparent to-transparent" />
        <span className={`absolute left-4 top-4 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider shadow-sm ${badgeTone}`}>
          {story.status}
        </span>
        {hasBeforeAfter && (
          <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-charcoal-900/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-cream-50 backdrop-blur">
            <Sparkles className="h-3 w-3 text-terracotta-300" />
            Before &amp; After
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="font-display text-2xl font-medium text-forest-900 group-hover:text-forest-700">
          {story.dogName}
        </h3>
        <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-terracotta-600">
          {story.medicalCondition}
        </p>

        <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-charcoal-600">
          {story.shortSummary || story.rescueDescription}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-cream-300 pt-4 text-xs text-charcoal-500">
          {story.rescueDate && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-forest-600" />
              {formatDate(story.rescueDate)}
            </span>
          )}
          {story.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-forest-600" />
              {story.location}
            </span>
          )}
        </div>

        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 transition-colors group-hover:text-terracotta-600">
          Read Full Story
          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
