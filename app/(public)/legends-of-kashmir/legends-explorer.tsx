'use client';

import { IS_STATIC_SITE, imgSrc } from '@/lib/site-utils';



import React, { useEffect, useMemo, useState } from 'react';
import { Search, ExternalLink, X, Sparkles, Info, Award, Heart, ChevronLeft, ChevronRight, BookOpen, ShieldCheck } from 'lucide-react';
import type { Personality } from '@/lib/queries';
import { useSiteSettings } from '@/components/site/settings-provider';

export const LEGENDS_DISCLAIMER =
  'Artistic illustration (AI-generated interpretation) — not an authentic historical photograph. No contemporary photographs exist for these historical figures.';

function safeHttpUrl(u: string): string | null {
  try {
    const parsed = new URL(u);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return parsed.toString();
    return null;
  } catch {
    return null;
  }
}

export function LegendsExplorer({ initialPersonalities }: { initialPersonalities: Personality[] }) {
  const { settings } = useSiteSettings();
  const [people, setPeople] = useState(initialPersonalities);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const [selected, setSelected] = useState<Personality | null>(null);

  useEffect(() => setPeople(initialPersonalities), [initialPersonalities]);

  useEffect(() => {
    if (IS_STATIC_SITE) return;
    let cancelled = false;
    const load = async () => {
      try {
        const r = await fetch('/api/public/catalog', { cache: 'no-store' });
        if (!r.ok) return;
        const d = await r.json();
        if (!cancelled && d?.ok) {
          setPeople(d.personalities);
          setSelected((sel) => (sel ? d.personalities.find((x: Personality) => x.id === sel.id) || null : null));
        }
      } catch {}
    };
    window.addEventListener('focus', load);
    return () => {
      cancelled = true;
      window.removeEventListener('focus', load);
    };
  }, []);

  const categories = useMemo(() => ['All', ...Array.from(new Set(people.map((p) => p.category)))], [people]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return people.filter((p) => {
      if (cat !== 'All' && p.category !== cat) return false;
      if (!term) return true;
      return `${p.name} ${p.era} ${p.field} ${p.category} ${p.shortSummary}`.toLowerCase().includes(term);
    });
  }, [people, q, cat]);

  useEffect(() => {
    if (!selected) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [selected]);

  const goRelative = (delta: number) => {
    if (!selected || !people.length) return;
    const pos = people.findIndex((p) => p.id === selected.id);
    const next = people[(pos + delta + people.length) % people.length];
    setSelected(next || null);
  };

  return (
    <>
      {/* Integrity & AI portrait notice box */}
      <section className="bg-white pt-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start gap-4 rounded-3xl border border-gold/35 bg-[#FBF7EB] p-5 sm:flex-row sm:items-start sm:p-7">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gold text-white">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold text-brand sm:text-2xl">Respectfully Presented · Rooted in Documented History</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                Every figure featured on this page is a genuinely Kashmiri historical personality — from medieval hydraulic engineers and kings to poets, historians and philosophers. We cite our sources for every biography and clearly label stories that belong to oral tradition rather than proven fact.
              </p>
              <p className="mt-3 flex items-start gap-2 rounded-xl bg-white p-3 text-xs font-semibold leading-relaxed text-brand ring-1 ring-gold/30">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>{LEGENDS_DISCLAIMER}</span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Search & categories */}
      <section className="bg-ivory py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 rounded-3xl bg-white p-5 shadow-card sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCat(c)}
                    aria-pressed={cat === c}
                    className={`rounded-full px-4 py-2 text-xs font-bold transition ${cat === c ? 'bg-brand text-white' : 'bg-slate-100 text-slate-700 hover:bg-brand/10'}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <div className="relative w-full lg:w-80">
                <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, era, field…" aria-label="Search legends of Kashmir" className="field-input pl-10" />
              </div>
            </div>
          </div>

          {filtered.length > 0 ? (
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((p) => (
                <PersonalityCard key={p.id} person={p} onOpen={() => setSelected(p)} />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl bg-white py-16 text-center shadow-card">
              <BookOpen className="mx-auto mb-3 h-10 w-10 text-gold" />
              <h2 className="font-serif text-2xl font-bold text-brand">No personality matched your search</h2>
              <button type="button" onClick={() => { setQ(''); setCat('All'); }} className="btn-primary mt-5">Show All Legends</button>
            </div>
          )}
        </div>
      </section>

      {/* Full detail modal */}
      {selected && (
        <div
          className="fixed inset-0 z-[110] flex items-start justify-center overflow-y-auto bg-emerald-950/70 p-3 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="legend-modal-title"
          onClick={() => setSelected(null)}
        >
          <div className="relative my-4 w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-emerald-900/10 bg-white/95 px-5 py-4 backdrop-blur sm:px-8">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-gold">{selected.category} · {selected.era}</p>
                <p className="font-serif text-xl font-bold text-brand sm:text-2xl">{selected.name}</p>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => goRelative(-1)} aria-label="Previous legend" className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-brand hover:bg-brand hover:text-white">
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button type="button" onClick={() => goRelative(1)} aria-label="Next legend" className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-brand hover:bg-brand hover:text-white">
                  <ChevronRight className="h-5 w-5" />
                </button>
                <button type="button" onClick={() => setSelected(null)} aria-label="Close biography" className="ml-1 flex h-10 w-10 items-center justify-center rounded-full bg-brand text-white hover:bg-gold">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Disclaimer strip on modal too */}
            <div className="bg-[#FBF6E7] px-5 py-3 text-xs font-semibold text-[#6E5015] sm:px-8">
              {LEGENDS_DISCLAIMER}
            </div>

            <div className="p-5 sm:p-8">
              <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
                <div className="md:col-span-4">
                  <div className="sticky top-28">
                    <div className="overflow-hidden rounded-3xl border-4 border-white shadow-luxury ring-1 ring-gold/30">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imgSrc(selected.portraitImage)} alt={selected.portraitAlt} className="aspect-[4/5] w-full object-cover object-top" />
                    </div>
                    <p className="mt-3 rounded-xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">{LEGENDS_DISCLAIMER}</p>
                    <div className="mt-4 rounded-2xl bg-brand p-5 text-white">
                      <p className="text-[11px] font-bold uppercase tracking-widest text-gold">Era</p>
                      <p className="mt-1 text-sm font-semibold">{selected.era}</p>
                      <p className="mt-3 text-[11px] font-bold uppercase tracking-widest text-gold">Field</p>
                      <p className="mt-1 text-sm font-semibold">{selected.field}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-8 md:col-span-8">
                  <section>
                    <h3 className="font-serif text-3xl font-bold text-brand sm:text-4xl">{selected.name}</h3>
                    <p className="mt-2 text-sm font-medium text-slate-500">{selected.field}</p>
                    <h4 className="mt-6 text-xs font-extrabold uppercase tracking-widest text-gold">Biography</h4>
                    <div className="mt-3 space-y-3.5 text-sm leading-relaxed text-slate-700 sm:text-[15px]">
                      {selected.biography.map((para, i) => <p key={i}>{para}</p>)}
                    </div>
                  </section>

                  {selected.achievements.length > 0 && (
                    <section className="rounded-2xl bg-slate-50 p-5 sm:p-6">
                      <h4 className="flex items-center gap-2 font-serif text-2xl font-bold text-brand"><Award className="h-5 w-5 text-gold" /> Key Achievements</h4>
                      <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700">
                        {selected.achievements.map((a, i) => (
                          <li key={i} className="flex items-start gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" /> <span>{a}</span></li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {selected.contribution.length > 0 && (
                    <section className="rounded-2xl bg-emerald-50/60 p-5 ring-1 ring-emerald-900/10 sm:p-6">
                      <h4 className="flex items-center gap-2 font-serif text-2xl font-bold text-brand"><Heart className="h-5 w-5 text-brand" /> Contribution to Science, Learning &amp; Society</h4>
                      <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700">
                        {selected.contribution.map((c, i) => (
                          <li key={i} className="flex items-start gap-2.5"><Sparkles className="mt-1 h-3.5 w-3.5 shrink-0 text-gold" /> <span>{c}</span></li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {selected.notesOnSources && (
                    <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5 text-xs leading-relaxed text-slate-600">
                      <h4 className="mb-1.5 font-bold uppercase tracking-wider text-slate-700">Historical Notes &amp; Source Caveats</h4>
                      {selected.notesOnSources}
                    </section>
                  )}

                  {selected.sources.length > 0 && (
                    <section>
                      <h4 className="font-serif text-xl font-bold text-brand">Sources &amp; Further Reading</h4>
                      <ul className="mt-3 space-y-2">
                        {selected.sources.map((src, i) => {
                          const url = safeHttpUrl(src.url);
                          if (!url) return null;
                          return (
                            <li key={i}>
                              <a href={url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 rounded-xl border border-emerald-900/10 bg-white px-4 py-2.5 text-xs font-semibold text-brand transition hover:border-gold hover:bg-gold-soft/40 sm:text-sm">
                                <span>{src.label}</span>
                                <ExternalLink className="h-4 w-4 shrink-0 text-gold" />
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4 text-xs text-slate-600 sm:px-8">
              <span>{settings.siteName} · {settings.tagline}</span>
              <button type="button" onClick={() => setSelected(null)} className="btn-primary px-5 py-2 text-xs">Close Biography</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function PersonalityCard({ person, onOpen }: { person: Personality; onOpen: () => void }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-emerald-900/10 bg-white shadow-card transition duration-300 hover:-translate-y-1.5 hover:shadow-luxury">
      <button type="button" onClick={onOpen} className="relative block aspect-[4/5] w-full overflow-hidden bg-brand/10 text-left" aria-label={`Read biography of ${person.name}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imgSrc(person.portraitImage)} alt={person.portraitAlt} loading="lazy" decoding="async" className="aspect-[4/5] h-full w-full object-cover object-top transition duration-700 group-hover:scale-105" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#07251B]/95 via-[#07251B]/55 to-transparent px-4 pb-4 pt-16 text-white">
          <p className="text-[10px] font-bold uppercase tracking-widest text-gold">{person.era}</p>
          <h3 className="font-serif text-2xl font-bold leading-tight">{person.name}</h3>
        </div>
      </button>

      <div className="flex flex-1 flex-col p-4">
        <span className="mb-2 self-start rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand">{person.category}</span>
        <p className="line-clamp-4 flex-1 text-xs leading-relaxed text-slate-600">{person.shortSummary}</p>

        {/* Required disclaimer on EVERY Legends card */}
        <p className="mt-3 border-t border-slate-100 pt-2.5 text-[10px] leading-snug text-slate-500">
          {LEGENDS_DISCLAIMER}
        </p>

        <button
          type="button"
          onClick={onOpen}
          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-brand px-3 py-2.5 text-xs font-bold text-white transition hover:bg-gold"
        >
          <BookOpen className="h-3.5 w-3.5" /> Biography &amp; Sources
        </button>
      </div>
    </article>
  );
}
