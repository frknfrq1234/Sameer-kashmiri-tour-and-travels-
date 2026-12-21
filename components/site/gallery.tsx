'use client';

import { imgSrc } from '@/lib/site-utils';

import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';

export function ImageGallery({ images, title }: { images: string[]; title: string }) {
  const list = images.length ? images : ['/images/hero/dal-sunset.webp'];
  const [idx, setIdx] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const safeIdx = idx % list.length;

  useEffect(() => {
    if (!lightbox) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(false);
      if (e.key === 'ArrowRight') setIdx((i) => (i + 1) % list.length);
      if (e.key === 'ArrowLeft') setIdx((i) => (i - 1 + list.length) % list.length);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [lightbox, list.length]);

  return (
    <div>
      <div className="group relative overflow-hidden rounded-3xl bg-brand/10 shadow-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imgSrc(list[safeIdx])} alt={`${title} — photo ${safeIdx + 1}`} className="aspect-[16/10] w-full object-cover transition duration-500" />
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/65 to-transparent p-4 pt-12 text-xs font-semibold text-white">
          <span>{title} · Photo {safeIdx + 1} of {list.length}</span>
          <button
            type="button"
            onClick={() => setLightbox(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-2 text-xs font-bold text-white backdrop-blur transition hover:bg-gold"
          >
            <Expand className="h-3.5 w-3.5" /> View Fullscreen
          </button>
        </div>
        {list.length > 1 && (
          <>
            <button type="button" onClick={() => setIdx((safeIdx - 1 + list.length) % list.length)} aria-label="Previous photo" className="absolute left-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/85 text-brand shadow transition hover:bg-white">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => setIdx((safeIdx + 1) % list.length)} aria-label="Next photo" className="absolute right-3 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/85 text-brand shadow transition hover:bg-white">
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {list.length > 1 && (
        <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5 lg:grid-cols-6">
          {list.map((img, i) => (
            <button
              key={img + i}
              type="button"
              onClick={() => setIdx(i)}
              aria-label={`Show photo ${i + 1} of ${title}`}
              aria-pressed={i === safeIdx}
              className={`overflow-hidden rounded-xl border-2 transition ${i === safeIdx ? 'border-gold ring-2 ring-gold/25' : 'border-transparent opacity-80 hover:opacity-100'}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imgSrc(img)} alt={`${title} thumbnail ${i + 1}`} loading="lazy" className="aspect-[4/3] w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {lightbox && (
        <div className="fixed inset-0 z-[120] flex flex-col items-center justify-center bg-black/92 p-4 backdrop-blur" role="dialog" aria-modal="true" aria-label={`${title} photo gallery`} onClick={() => setLightbox(false)}>
          <button type="button" onClick={() => setLightbox(false)} aria-label="Close fullscreen gallery" className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white hover:bg-gold">
            <X className="h-6 w-6" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imgSrc(list[safeIdx])} alt={`${title} large photo ${safeIdx + 1}`} onClick={(e) => e.stopPropagation()} className="max-h-[80vh] max-w-full rounded-xl object-contain shadow-2xl" />
          <p className="mt-4 text-sm font-semibold text-white/80">{title} · {safeIdx + 1} / {list.length}</p>
          {list.length > 1 && (
            <div className="mt-4 flex gap-4">
              <button type="button" onClick={(e) => { e.stopPropagation(); setIdx((safeIdx - 1 + list.length) % list.length); }} className="btn-gold px-4 py-2 text-xs">Previous</button>
              <button type="button" onClick={(e) => { e.stopPropagation(); setIdx((safeIdx + 1) % list.length); }} className="btn-gold px-4 py-2 text-xs">Next</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
