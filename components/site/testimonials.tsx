'use client';

import { imgSrc } from '@/lib/site-utils';

import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Star, Quote } from 'lucide-react';
import type { Testimonial } from '@/lib/queries';

export function TestimonialsSection({ testimonials }: { testimonials: Testimonial[] }) {
  const [start, setStart] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = testimonials.length;

  useEffect(() => {
    if (paused || total <= 3) return;
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') setStart((s) => (s + 1) % total);
    }, 7000);
    return () => clearInterval(id);
  }, [paused, total]);

  if (!total) return null;

  const visible: Testimonial[] = [];
  for (let i = 0; i < Math.min(3, total); i++) {
    visible.push(testimonials[(start + i) % total]);
  }

  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {visible.map((t) => (
          <figure key={`${t.id}-${start}`} className="animate-fade-up flex flex-col rounded-3xl border border-emerald-900/10 bg-white p-7 shadow-card">
            <div className="flex items-center justify-between">
              <Quote className="h-9 w-9 text-gold/30" />
              <div className="flex items-center gap-0.5 text-gold" aria-label={`Rated ${t.rating} out of 5`}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`h-4 w-4 ${i < Math.round(t.rating) ? 'fill-gold' : ''}`} />
                ))}
              </div>
            </div>
            <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-slate-700 sm:text-[15px]">“{t.review}”</blockquote>
            <figcaption className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand font-serif text-lg font-bold text-white">
                {t.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imgSrc(t.image)} alt={t.name} className="h-full w-full object-cover" />
                ) : (
                  t.name.charAt(0)
                )}
              </div>
              <div>
                <div className="font-bold text-slate-900">{t.name}</div>
                <div className="text-xs text-slate-500">{t.location}{t.trip ? ` · ${t.trip}` : ''}</div>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-center gap-3">
        <button type="button" onClick={() => setStart((s) => (s - 1 + total) % total)} aria-label="Previous testimonials" className="flex h-11 w-11 items-center justify-center rounded-full border border-brand/20 bg-white text-brand transition hover:bg-brand hover:text-white">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-1.5">
          {testimonials.map((t, i) => (
            <button key={t.id} type="button" onClick={() => setStart(i)} aria-label={`Go to testimonial ${i + 1}`} className={`h-2 rounded-full transition-all ${i >= start && i < start + 3 ? 'w-6 bg-gold' : 'w-2 bg-brand/20'}`} />
          ))}
        </div>
        <button type="button" onClick={() => setStart((s) => (s + 1) % total)} aria-label="Next testimonials" className="flex h-11 w-11 items-center justify-center rounded-full border border-brand/20 bg-white text-brand transition hover:bg-brand hover:text-white">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
