'use client';

import { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

export function BeforeAfterSlider({ beforeSrc, afterSrc, dogName = 'Rescued Dog' }) {
  const [position, setPosition] = useState(50);

  if (!beforeSrc || !afterSrc) return null;

  return (
    <div className="relative overflow-hidden rounded-3xl border border-cream-400 bg-charcoal-900 shadow-editorial select-none">
      <div className="relative aspect-[16/10] w-full">
        {/* After (base layer) */}
        <img
          src={afterSrc}
          alt={`${dogName} after recovery`}
          className="absolute inset-0 h-full w-full object-cover"
          draggable={false}
        />

        {/* Before (clipped overlay) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={beforeSrc}
            alt={`${dogName} when rescued`}
            className="h-full w-full object-cover"
            draggable={false}
          />
        </div>

        {/* Labels */}
        <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-charcoal-900/75 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cream-50 backdrop-blur">
          Before Rescue
        </span>
        <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-forest-700/85 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cream-50 backdrop-blur">
          After Recovery
        </span>

        {/* Divider line + handle */}
        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-cream-50/90 shadow-lg"
          style={{ left: `${position}%` }}
        >
          <div className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-cream-50 bg-forest-700 text-cream-50 shadow-editorial">
            <MoveHorizontal className="h-5 w-5" />
          </div>
        </div>

        {/* Accessible range input */}
        <input
          type="range"
          min={5}
          max={95}
          value={position}
          onChange={(e) => setPosition(Number(e.target.value))}
          aria-label="Compare before rescue and after recovery photos"
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
        />
      </div>
    </div>
  );
}
