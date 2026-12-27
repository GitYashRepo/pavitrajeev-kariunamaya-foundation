import { FadeUp } from '@/components/ui/MotionPrimitives';

export function PageHero({ eyebrow, title, description, imageUrl, children }) {
  return (
    <section className="relative overflow-hidden bg-forest-900 pb-16 pt-32 sm:pb-24 sm:pt-40">
      {imageUrl && (
        <>
          <img
            src={imageUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-900 via-forest-900/80 to-forest-900/65" />
        </>
      )}
      <div className="editorial-container relative z-10">
        <FadeUp className="max-w-3xl">
          {eyebrow && (
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-terracotta-300">
              <span className="h-1.5 w-1.5 rounded-full bg-terracotta-400" />
              {eyebrow}
            </p>
          )}
          <h1 className="mt-4 font-display text-4xl font-medium leading-[1.08] tracking-tight text-cream-50 sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          {description && (
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-cream-200/85 sm:text-lg">
              {description}
            </p>
          )}
          {children && <div className="mt-8">{children}</div>}
        </FadeUp>
      </div>
    </section>
  );
}
