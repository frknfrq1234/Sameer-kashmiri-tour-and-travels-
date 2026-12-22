import React from 'react';
import { imgSrc } from '@/lib/site-utils';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export function SectionHeading({
  kicker,
  title,
  description,
  align = 'center',
  light = false,
  action
}: {
  kicker?: string;
  title: string;
  description?: string;
  align?: 'center' | 'left';
  light?: boolean;
  action?: { href: string; label: string };
}) {
  return (
    <div className={`mb-10 flex flex-col gap-4 ${align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl text-left lg:flex-row lg:max-w-none lg:items-end lg:justify-between'} sm:mb-12`}>
      <div className={align === 'left' ? 'max-w-2xl' : ''}>
        {kicker && (
          <div className={`mb-3 inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.26em] ${light ? 'text-gold' : 'text-[#9A7123]'}`}>
            <span className="h-[1.5px] w-7 bg-gold" /> {kicker} {align === 'center' && <span className="h-[1.5px] w-7 bg-gold" />}
          </div>
        )}
        <h2 className={`font-serif text-3xl font-bold leading-[1.12] tracking-tight sm:text-4xl lg:text-[2.75rem] ${light ? 'text-white' : 'text-brand'}`}>
          {title}
        </h2>
        {description && (
          <p className={`mt-4 text-base leading-relaxed ${light ? 'text-white/75' : 'text-slate-600'}`}>{description}</p>
        )}
      </div>
      {action && (
        <Link
          href={action.href}
          className={`inline-flex shrink-0 items-center gap-1.5 self-center rounded-full border px-5 py-2.5 text-sm font-bold transition lg:self-auto ${
            light ? 'border-gold/50 text-gold hover:bg-gold hover:text-white' : 'border-brand/20 text-brand hover:bg-brand hover:text-white'
          }`}
        >
          {action.label} <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export function PageHero({
  kicker,
  title,
  subtitle,
  image,
  breadcrumbs = []
}: {
  kicker: React.ReactNode;
  title: string;
  subtitle?: React.ReactNode;
  image: string;
  breadcrumbs?: { label: string; href?: string }[];
}) {
  return (
    <section className="relative flex min-h-[360px] items-end overflow-hidden bg-brand-deep text-white sm:min-h-[430px]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={imgSrc(image)} alt={title} className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#071e16]/95 via-[#09261d]/72 to-[#09261d]/45" />
      <div className="lattice-dark absolute inset-0" />
      <div className="relative mx-auto w-full max-w-7xl px-4 pb-12 pt-20 sm:px-6 lg:px-8 lg:pb-16">
        <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-xs font-semibold text-white/75">
          <Link href="/" className="transition hover:text-gold">Home</Link>
          {breadcrumbs.map((b) => (
            <React.Fragment key={b.label}>
              <ChevronRight className="h-3.5 w-3.5 text-gold" />
              {b.href ? <Link href={b.href} className="transition hover:text-gold">{b.label}</Link> : <span className="text-gold">{b.label}</span>}
            </React.Fragment>
          ))}
        </nav>
        <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.3em] text-gold">{kicker}</p>
        <h1 className="max-w-4xl font-serif text-4xl font-bold leading-[1.06] sm:text-5xl lg:text-6xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-lg">{subtitle}</p>}
      </div>
    </section>
  );
}
