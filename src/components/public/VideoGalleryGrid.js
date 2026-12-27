'use client';

import { useMemo, useState } from 'react';
import { Film, Play, Youtube } from 'lucide-react';
import { VideoModal } from '@/components/ui/VideoModal';
import { getYouTubeThumbnailUrl } from '@/lib/youtube';

export function VideoGalleryGrid({ videos = [], categories = [], compact = false }) {
  const [activeCat, setActiveCat] = useState('all');
  const [selectedVideo, setSelectedVideo] = useState(null);

  const filterTabs = useMemo(() => {
    const base = [{ slug: 'all', name: 'All Videos' }];
    return [...base, ...(categories || [])];
  }, [categories]);

  const filtered = useMemo(() => {
    const list =
      activeCat === 'all'
        ? videos
        : videos.filter((v) => String(v.category || '').toLowerCase() === activeCat);
    return compact ? list.slice(0, 6) : list;
  }, [videos, activeCat, compact]);

  return (
    <div>
      {!compact && categories.length > 0 && (
        <div className="mb-8 flex flex-wrap gap-2">
          {filterTabs.map((tab) => {
            const active = activeCat === tab.slug;
            return (
              <button
                key={tab.slug}
                type="button"
                onClick={() => setActiveCat(tab.slug)}
                className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition-all ${
                  active
                    ? 'bg-forest-700 text-cream-50 shadow-soft'
                    : 'border border-cream-400 bg-cream-50 text-charcoal-600 hover:border-forest-600/30'
                }`}
              >
                {tab.name}
              </button>
            );
          })}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-cream-500/80 bg-cream-200/45 px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cream-300 text-forest-700">
            <Film className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-xl font-medium text-forest-800">
            Rescue &amp; awareness videos coming soon
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-charcoal-500">
            Verified field rescue videos, veterinary treatment updates, and YouTube stories uploaded via the admin dashboard will play right here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((video) => {
            const isYT = video.sourceType === 'youtube';
            const thumb =
              video.thumbnailUrl || (isYT ? getYouTubeThumbnailUrl(video.publicId || video.url) : '');

            return (
              <button
                key={video._id || video.url}
                type="button"
                onClick={() => setSelectedVideo(video)}
                className="group flex flex-col overflow-hidden rounded-3xl border border-cream-400/70 bg-cream-50 text-left shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-editorial"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-forest-900">
                  {thumb ? (
                    <img
                      src={thumb}
                      alt={video.title}
                      loading="lazy"
                      className="h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-105 group-hover:opacity-100"
                    />
                  ) : (
                    <video
                      src={`${video.url}#t=0.5`}
                      preload="metadata"
                      muted
                      playsInline
                      className="h-full w-full object-cover opacity-85"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/60 via-transparent to-transparent" />
                  <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-cream-50/92 text-forest-800 shadow-editorial transition-transform duration-300 group-hover:scale-110 group-hover:bg-terracotta-500 group-hover:text-cream-50">
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </span>
                  {isYT && (
                    <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-charcoal-900/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-cream-50 backdrop-blur">
                      <Youtube className="h-3.5 w-3.5 text-terracotta-300" />
                      YouTube
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-terracotta-600">
                    {String(video.category || 'general').replace(/-/g, ' ')}
                  </span>
                  <h3 className="mt-1.5 font-display text-lg font-medium leading-snug text-forest-900 group-hover:text-forest-700">
                    {video.title}
                  </h3>
                  {video.description && (
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-charcoal-500">
                      {video.description}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      <VideoModal video={selectedVideo} onClose={() => setSelectedVideo(null)} />
    </div>
  );
}
