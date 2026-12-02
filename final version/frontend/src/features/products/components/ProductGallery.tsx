'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';

export interface ProductImageData {
  id: string;
  url: string;
  altEn: string | null;
  altFa: string | null;
  altAr?: string | null;
  isPrimary: boolean;
  sortOrder: number;
}

interface ProductGalleryProps {
  images: ProductImageData[];
  productName: string;
  locale?: string;
  /** Legacy Product.image, shown only when the product has no gallery records. */
  fallbackImageUrl?: string | null;
}

const LABELS = {
  fa: { prev: 'تصویر قبلی', next: 'تصویر بعدی', image: 'تصویر', of: 'از', empty: 'تصویری برای این محصول ثبت نشده است' },
  en: { prev: 'Previous image', next: 'Next image', image: 'Image', of: 'of', empty: 'No image available' },
  ar: { prev: 'الصورة السابقة', next: 'الصورة التالية', image: 'الصورة', of: 'من', empty: 'لا توجد صورة لهذا المنتج' },
} as const;

// Absolute URLs (legacy Product.image) may point to hosts outside next.config remotePatterns.
const isExternal = (url: string) => /^https?:\/\//i.test(url);

function ChevronIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-5 w-5 rtl:rotate-180">
      <path d="M12.5 15 7.5 10l5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ProductGallery({ images, productName, locale = 'fa', fallbackImageUrl }: ProductGalleryProps) {
  const labels = LABELS[locale === 'en' || locale === 'ar' ? locale : 'fa'];

  // Gallery order = admin sortOrder; the primary image is only the starting slide.
  const slides: ProductImageData[] =
    images.length > 0
      ? [...images].sort((a, b) => a.sortOrder - b.sortOrder)
      : fallbackImageUrl
        ? [{ id: 'legacy', url: fallbackImageUrl, altEn: null, altFa: null, isPrimary: true, sortOrder: 0 }]
        : [];

  const primaryIndex = Math.max(0, slides.findIndex((img) => img.isPrimary));
  const [index, setIndex] = useState(primaryIndex);
  const count = slides.length;
  const current = slides[Math.min(index, count - 1)];

  const go = useCallback(
    (delta: number) => setIndex((i) => (i + delta + count) % count),
    [count],
  );

  const thumbsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const strip = thumbsRef.current;
    const active = strip?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!strip || !active) return;
    // Scroll only the thumbnail strip (never the page) to keep the active thumb visible.
    const s = strip.getBoundingClientRect();
    const a = active.getBoundingClientRect();
    if (a.left < s.left) strip.scrollBy({ left: a.left - s.left - 8, behavior: 'smooth' });
    else if (a.right > s.right) strip.scrollBy({ left: a.right - s.right + 8, behavior: 'smooth' });
  }, [index]);

  const touchStartX = useRef<number | null>(null);

  if (!current) {
    return (
      <div className="flex aspect-[4/3] w-full items-center justify-center bg-slate-50 px-4 text-center text-sm text-slate-500">
        {labels.empty}
      </div>
    );
  }

  const altFor = (img: ProductImageData, i: number) =>
    (locale === 'en' ? img.altEn : locale === 'ar' ? img.altAr : img.altFa)?.trim() ||
    (count > 1 ? `${productName} – ${labels.image} ${i + 1}` : productName);

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (count < 2 || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    // The arrow pointing in the reading direction moves forward.
    const forward = rtl ? e.key === 'ArrowLeft' : e.key === 'ArrowRight';
    e.preventDefault();
    go(forward ? 1 : -1);
  }

  function handleTouchEnd(e: React.TouchEvent<HTMLDivElement>) {
    const start = touchStartX.current;
    touchStartX.current = null;
    if (start === null || count < 2) return;
    const dx = e.changedTouches[0].clientX - start;
    if (Math.abs(dx) < 40) return;
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    // Swiping against the reading direction reveals the next image.
    go((dx < 0) !== rtl ? 1 : -1);
  }

  const navBtn =
    'absolute top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md border border-slate-200 bg-white/90 text-slate-800 shadow-sm transition-colors hover:border-teal-500/50 hover:text-teal-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600';

  return (
    <div
      className="flex flex-col gap-3 p-3 sm:p-4"
      role="region"
      aria-roledescription="carousel"
      aria-label={productName}
      onKeyDown={handleKeyDown}
    >
      {/* Main image */}
      <div
        className="relative overflow-hidden rounded-md bg-slate-50"
        onTouchStart={(e) => { touchStartX.current = e.touches[0].clientX; }}
        onTouchEnd={handleTouchEnd}
      >
        <div className="relative aspect-[4/3] w-full">
          <Image
            key={current.id}
            src={current.url}
            alt={altFor(current, index)}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-contain"
            priority={index === primaryIndex}
            unoptimized={isExternal(current.url)}
          />
        </div>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label={labels.prev}
              data-gallery-prev=""
              className={`${navBtn} start-2`}
            >
              <ChevronIcon />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label={labels.next}
              data-gallery-next=""
              className={`${navBtn} end-2`}
            >
              <span className="rotate-180">
                <ChevronIcon />
              </span>
            </button>
            <span
              className="absolute bottom-2 end-2 rounded bg-slate-900/70 px-2 py-0.5 text-xs font-medium tabular-nums text-white"
              dir="ltr"
              aria-live="polite"
            >
              {index + 1} / {count}
            </span>
          </>
        )}
      </div>

      {/* Thumbnails — a horizontal strip so it stays usable on narrow screens */}
      {count > 1 && (
        <div ref={thumbsRef} className="flex snap-x gap-2 overflow-x-auto pb-1" data-gallery-thumbs="">
          {slides.map((img, i) => {
            const isActive = i === index;
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => setIndex(i)}
                className={[
                  'relative h-16 w-16 shrink-0 snap-start overflow-hidden rounded-md border-2 bg-slate-50 transition-colors sm:h-20 sm:w-20',
                  isActive ? 'border-teal-600' : 'border-slate-200 hover:border-teal-500/50',
                ].join(' ')}
                aria-label={`${labels.image} ${i + 1} ${labels.of} ${count}`}
                aria-current={isActive ? 'true' : undefined}
              >
                <Image
                  src={img.url}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-contain"
                  unoptimized={isExternal(img.url)}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
