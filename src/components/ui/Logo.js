export function Logo({ light = false, compact = false }) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 ${
          light ? 'bg-cream-50/15 ring-1 ring-cream-50/30' : 'bg-forest-700 shadow-soft'
        }`}
      >
        <svg viewBox="0 0 40 40" className="h-6 w-6" fill="none" aria-hidden="true">
          {/* Gentle protective leaf/heart contour */}
          <path
            d="M20 34C20 34 7 25.4 7 15.6C7 10.6 10.8 7 15.2 7C17.7 7 19.2 8.2 20 9.6C20.8 8.2 22.3 7 24.8 7C29.2 7 33 10.6 33 15.6C33 25.4 20 34 20 34Z"
            stroke={light ? '#FAF6F0' : '#FAF6F0'}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Subtle warm paw print inside */}
          <circle cx="15.8" cy="16.2" r="1.5" fill="#D97A40" />
          <circle cx="20" cy="14.2" r="1.6" fill="#D97A40" />
          <circle cx="24.2" cy="16.2" r="1.5" fill="#D97A40" />
          <path
            d="M16.2 21.6C16.2 19.5 17.9 18 20 18C22.1 18 23.8 19.5 23.8 21.6C23.8 23.2 22.2 24.1 20 24.1C17.8 24.1 16.2 23.2 16.2 21.6Z"
            fill="#D97A40"
          />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <p
            className={`font-display text-[17px] font-semibold tracking-tight ${
              light ? 'text-cream-50' : 'text-forest-800'
            }`}
          >
            Pavitra Jeev
          </p>
          <p
            className={`text-[10px] font-semibold uppercase tracking-[0.2em] ${
              light ? 'text-cream-200/80' : 'text-terracotta-600'
            }`}
          >
            Karunamaya Foundation
          </p>
        </div>
      )}
    </div>
  );
}
