'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, Expand } from 'lucide-react';
import { LightboxModal } from '@/components/ui/LightboxModal';

export function PhotoGalleryGrid({ images = [], categories = [], compact = false }) {
  const [activeCat, setActiveCat] = useState('all');
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const filterTabs = useMemo(() => {
    const base = [{ slug: 'all', name: 'All Moments' }];
    const catList = categories.length
      ? categories
      : [
          { slug: 'rescue-operations', name: 'Rescue Operations' },
          { slug: 'medical-treatments', name: 'Medical Treatments' },
          { slug: 'feeding-drives', name: 'Feeding Drives' },
          { slug: 'recovered-animals', name: 'Recovered Animals' },
          { slug: 'volunteers', name: 'Volunteers' },
          { slug: 'events-campaigns', name: 'Events & Campaigns' },
        ];
    return [...base, ...catList];
  }, [categories]);

  const filtered = useMemo(() => {
    const list =
      activeCat === 'all'
        ? images
        : images.filter((img) => String(img.category || '').toLowerCase() === activeCat);
    return compact ? list.slice(0, 9) : list;
  }, [images, activeCat, compact]);

  return (
    <div>
      {/* Category filter pills */}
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
                  : 'border border-cream-400 bg-cream-50 text-charcoal-600 hover:border-forest-600/30 hover:text-forest-800'
              }`}
            >
              {tab.name}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-cream-500/80 bg-cream-200/45 px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cream-300 text-forest-700">
            <Camera className="h-6 w-6" />
          </div>
          <h3 className="mt-4 font-display text-xl font-medium text-forest-800">
            {activeCat === 'all'
              ? 'Gallery photographs will appear here soon'
              : 'No photos in this category yet'}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-charcoal-500">
            {activeCat === 'all'
              ? 'Administrators can upload and organize verified rescue, medical, feeding, and volunteer photographs directly from the admin dashboard.'
              : 'Choose another filter above or check back as new field photographs are published.'}
          </p>
        </div>
      ) : (
        <motion.div layout className="masonry-grid">
          <AnimatePresence mode="popLayout">
            {filtered.map((item, idx) => (
              <motion.button
                key={item._id || item.url}
                layout
                type="button"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.35 }}
                onClick={() => setLightboxIdx(idx)}
                className="masonry-item group relative block w-full overflow-hidden rounded-3xl border border-cream-400/60 bg-cream-200 text-left shadow-card focus:outline-none focus:ring-2 focus:ring-terracotta-500"
              >
                <img
                  src={item.url}
                  alt={item.altText || item.title}
                  loading="lazy"
                  className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/75 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 opacity-0 transition-all duration-300 translate-y-2 group-hover:translate-y-0 group-hover:opacity-100">
                  <div>
                    <p className="font-display text-base font-medium text-cream-50">{item.title}</p>
                    {item.description && (
                      <p className="mt-0.5 line-clamp-2 text-xs text-cream-200/85">
                        {item.description}
                      </p>
                    )}
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream-50/20 text-cream-50 backdrop-blur">
                    <Expand className="h-4 w-4" />
                  </span>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <LightboxModal
        items={filtered}
        index={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onNavigate={setLightboxIdx}
      />
    </div>
  );
}
