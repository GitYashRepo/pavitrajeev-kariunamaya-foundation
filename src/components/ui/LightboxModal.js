'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export function LightboxModal({ items = [], index, onClose, onNavigate }) {
  const active = index !== null && index >= 0 ? items[index] : null;

  useEffect(() => {
    if (active === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && items.length > 1) onNavigate((index + 1) % items.length);
      if (e.key === 'ArrowLeft' && items.length > 1)
        onNavigate((index - 1 + items.length) % items.length);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [active, index, items.length, onClose, onNavigate]);

  return (
    <AnimatePresence>
      {active && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center p-4 sm:p-8">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-charcoal-900/90 backdrop-blur-md"
          />
          <button
            type="button"
            onClick={onClose}
            className="absolute right-5 top-5 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-cream-50/15 text-cream-50 transition hover:bg-cream-50/25"
            aria-label="Close image"
          >
            <X className="h-5 w-5" />
          </button>

          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => onNavigate((index - 1 + items.length) % items.length)}
                className="absolute left-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-cream-50/15 text-cream-50 transition hover:bg-cream-50/25"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate((index + 1) % items.length)}
                className="absolute right-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-cream-50/15 text-cream-50 transition hover:bg-cream-50/25"
                aria-label="Next image"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <motion.div
            key={active._id || active.url}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 flex max-h-[88vh] max-w-5xl flex-col items-center"
          >
            <img
              src={active.url}
              alt={active.altText || active.title || 'Foundation photograph'}
              className="max-h-[75vh] w-auto rounded-2xl object-contain shadow-editorial"
            />
            {(active.title || active.description || active.caption) && (
              <div className="mt-4 max-w-2xl text-center">
                {active.title && (
                  <p className="font-display text-lg font-medium text-cream-50">{active.title}</p>
                )}
                {(active.description || active.caption) && (
                  <p className="mt-1 text-sm text-cream-200/80">
                    {active.description || active.caption}
                  </p>
                )}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
