'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { getYouTubeEmbedUrl } from '@/lib/youtube';

export function VideoModal({ video, onClose }) {
  useEffect(() => {
    if (!video) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [video, onClose]);

  const isYouTube = video?.sourceType === 'youtube' || video?.type === 'youtube';
  const embedUrl = isYouTube ? getYouTubeEmbedUrl(video?.publicId || video?.url) : null;

  return (
    <AnimatePresence>
      {video && (
        <div className="fixed inset-0 z-[95] flex items-center justify-center p-4 sm:p-8">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-charcoal-900/85 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.25 }}
            className="relative z-10 w-full max-w-4xl overflow-hidden rounded-3xl bg-charcoal-900 shadow-editorial"
          >
            <div className="flex items-center justify-between gap-4 border-b border-cream-50/10 px-6 py-4">
              <div>
                <h3 className="font-display text-lg font-medium text-cream-50">
                  {video.title || 'Rescue Video'}
                </h3>
                {video.description && (
                  <p className="mt-0.5 line-clamp-1 text-xs text-cream-200/70">{video.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream-50/10 text-cream-50 transition hover:bg-cream-50/20"
                aria-label="Close video"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="aspect-video w-full bg-black">
              {isYouTube && embedUrl ? (
                <iframe
                  src={`${embedUrl}&autoplay=1`}
                  title={video.title || 'Video player'}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  src={video.url}
                  poster={video.thumbnailUrl || undefined}
                  controls
                  autoPlay
                  playsInline
                  className="h-full w-full object-contain"
                />
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
