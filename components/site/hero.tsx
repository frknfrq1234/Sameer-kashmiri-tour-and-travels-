'use client';

import { imgSrc } from '@/lib/site-utils';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Compass, MapPin, Star, Play, Pause } from 'lucide-react';
import { useSiteSettings } from './settings-provider';
import { WhatsappIcon } from '@/components/social-icons';
import type { HeroSlide } from '@/lib/site-utils';

const FALLBACK_SLIDES: HeroSlide[] = [
  { id: 'fb-1', image: '/images/hero/dal-sunset.webp', location: 'Dal Lake, Srinagar', caption: 'Golden hour on Kashmir’s liquid mirror' },
  { id: 'fb-2', image: '/images/hero/gulmarg-gondola.webp', location: 'Gulmarg', caption: 'Snowy alpine peaks from above' },
  { id: 'fb-3', image: '/images/hero/pahalgam-valley.webp', location: 'Pahalgam', caption: 'Pine-scented valleys and flowing rivers' }
];

export function HomeHero() {
  const { settings, whatsappUrl } = useSiteSettings();
  const slides = settings.heroSlides.length ? settings.heroSlides : FALLBACK_SLIDES;
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const wa = whatsappUrl(
    `Assalam-o-Alaikum ${settings.siteName}! I would love to plan a Kashmir holiday. Please help me with packages and availability.`
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (idx >= slides.length) setIdx(0);
  }, [idx, slides.length]);

  const next = useCallback(() => setIdx((i) => (i + 1) % slides.length), [slides.length]);
  const prev = useCallback(() => setIdx((i) => (i - 1 + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    if (paused || reduced || slides.length <= 1) return;
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') next();
    }, 6500);
    return () => clearInterval(id);
  }, [paused, reduced, slides.length, next]);

  const active = slides[idx % slides.length];

  return (
    <section
      aria-label={`${settings.siteName} — Experience the Magic of Kashmir`}
      className="relative flex min-h-[90svh] w-full items-center overflow-hidden bg-brand-deep text-white lg:min-h-[calc(100svh-108px)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {slides.map((s, i) => (
        <div key={s.id + i} className={`absolute inset-0 transition-opacity duration-1000 ease-out ${i === idx % slides.length ? 'z-0 opacity-100' : 'pointer-events-none opacity-0'}`} aria-hidden={i !== idx % slides.length}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imgSrc(s.image)}
            alt={i === idx % slides.length ? `${s.location} — Kashmir` : ''}
            className={`h-full w-full object-cover ${!reduced && i === idx % slides.length ? 'kenburns-slow' : ''}`}
            fetchPriority={i === 0 ? 'high' : undefined}
            loading={i === 0 ? 'eager' : 'lazy'}
          />
        </div>
      ))}

      {/* Rich editorial dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#051b14]/88 via-[#082a20]/62 to-[#082a20]/20" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#051b14]/80 via-transparent to-[#051b14]/25" />
      <div className="lattice-dark pointer-events-none absolute inset-0" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="max-w-3xl animate-fade-up">
          <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-gold/40 bg-white/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.24em] text-gold backdrop-blur">
            <Compass className="h-3.5 w-3.5" /> {settings.heroKicker || settings.tagline}
          </div>

          <h1 className="font-serif text-5xl font-semibold leading-[1.02] tracking-tight text-white drop-shadow-sm sm:text-6xl md:text-7xl lg:text-[5.5rem]">
            {settings.homepageHeading}
          </h1>

          <p className="mt-6 font-serif text-2xl italic text-gold sm:text-3xl">
            “{settings.homepageDescription}”
          </p>

          <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
            Handpicked houseboats, mountain-facing resorts, private vehicles and authentic local experiences — curated by a team that calls Kashmir home.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3.5">
            <Link href="/booking" className="btn-gold px-8 py-4 text-base shadow-2xl">
              Book Your Tour
            </Link>
            <Link
              href="/packages"
              className="inline-flex items-center justify-center rounded-full border border-white/45 bg-white/10 px-8 py-4 text-sm font-bold text-white backdrop-blur transition hover:bg-white hover:text-brand"
            >
              Explore Packages
            </Link>
            {wa && (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#25D366] px-6 py-4 text-sm font-bold text-white shadow-xl transition hover:bg-[#20bd5a]"
              >
                <WhatsappIcon size={20} /> WhatsApp Us
              </a>
            )}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-xs text-white/80">
            <span className="inline-flex items-center gap-2">
              <span className="flex text-gold">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-3.5 w-3.5 fill-gold" />)}</span>
              <strong className="font-bold text-white">{settings.statsRating || '4.9/5'}</strong> Guest Rating
            </span>
            <span className="h-4 w-px bg-white/25" />
            <span>{settings.statsTravellers || '12,500+'} Happy Travellers</span>
            <span className="h-4 w-px bg-white/25" />
            <span>{settings.statsSupport || '24×7'} Local Care</span>
          </div>
        </div>

        {/* Hero banner slide caption and controls — shows editable hero images from settings */}
        <div className="mt-12 flex items-center justify-between gap-4 sm:mt-16">
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/15 bg-black/30 px-4 py-3 backdrop-blur">
            <MapPin className="h-4 w-4 text-gold" />
            <div>
              <div className="text-xs font-bold text-white">{active.location}</div>
              <div className="text-[11px] text-white/65">{active.caption}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="mr-2 hidden items-center gap-1.5 sm:flex" role="tablist" aria-label="Hero banners">
              {slides.map((s, i) => (
                <button
                  key={s.id + '-dot-' + i}
                  type="button"
                  onClick={() => setIdx(i)}
                  aria-label={`Show banner ${i + 1}: ${s.location}`}
                  aria-selected={i === idx % slides.length}
                  className={`h-2 rounded-full transition-all ${i === idx % slides.length ? 'w-8 bg-gold' : 'w-2 bg-white/45 hover:bg-white/80'}`}
                />
              ))}
            </div>
            {!reduced && slides.length > 1 && (
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Resume slideshow' : 'Pause slideshow'}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/30 text-white backdrop-blur transition hover:bg-gold hover:text-white"
              >
                {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              </button>
            )}
            <button type="button" onClick={prev} aria-label="Previous hero banner" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/30 text-white backdrop-blur transition hover:bg-gold hover:text-white">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={next} aria-label="Next hero banner" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/30 text-white backdrop-blur transition hover:bg-gold hover:text-white">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
