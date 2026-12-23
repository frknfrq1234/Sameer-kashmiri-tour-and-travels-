'use client';

import { imgSrc } from '@/lib/site-utils';

import React, { useState } from 'react';
import Link from 'next/link';
import { Clock, MapPin, Star, Users, Luggage, ArrowUpRight, Check, Snowflake, Heart, Mountain, Car, BedDouble, Sparkles, Wifi, Utensils } from 'lucide-react';
import type { TourPackage, Destination, Vehicle, Hotel } from '@/lib/queries';
import { formatINR } from '@/lib/site-utils';
import { useSiteSettings } from './settings-provider';
import { useLivePackage, useLiveDestination } from './use-pages-live';
import { packageDetailHref, destinationDetailHref } from '@/lib/site-utils';
import { WhatsappIcon } from '@/components/social-icons';

export function DestinationCard({ dest: propDest }: { dest: Destination }) {
  const { whatsappUrl, settings } = useSiteSettings();
  const dest = useLiveDestination(propDest);
  if (!dest) return null;
  const wa = whatsappUrl(
    `Assalam-o-Alaikum ${settings.siteName}! I am interested in visiting ${dest.name} in Kashmir. Please share suggested stays, best season and a custom tour plan.`
  );

  return (
    <article className="lux-card group flex flex-col transition duration-300 hover:-translate-y-1.5 hover:shadow-luxury">
      <Link href={destinationDetailHref(dest.slug)} className="relative block aspect-[4/3] overflow-hidden bg-brand/10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imgSrc(dest.image)}
          alt={dest.name + ' — ' + dest.tagline}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-brand shadow backdrop-blur">
          {dest.region}
        </span>
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
          <h3 className="font-serif text-2xl font-bold drop-shadow">{dest.name}</h3>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold text-white transition group-hover:rotate-45">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#9A7123]">{dest.tagline}</p>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">{dest.shortDescription}</p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
          {dest.bestTime && (
            <span className="inline-flex items-center gap-1.5">
              <Snowflake className="h-3.5 w-3.5 text-mountain" /> Best: {dest.bestTime.split('(')[0].slice(0, 28)}
            </span>
          )}
          {dest.duration && (
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-mountain" /> {dest.duration.split('(')[0].slice(0, 24)}
            </span>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 pt-1">
          <Link href={destinationDetailHref(dest.slug)} className="btn-primary flex-1 px-4 py-2.5 text-xs">
            Explore {dest.name}
          </Link>
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`WhatsApp Enquire about ${dest.name}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#25D366]/40 bg-[#25D366]/10 px-3.5 py-2.5 text-xs font-bold text-[#13833d] transition hover:bg-[#25D366] hover:text-white"
            >
              <WhatsappIcon size={15} /> Enquire
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function PackageCard({ pkg: propPkg }: { pkg: TourPackage }) {
  const { whatsappUrl, settings } = useSiteSettings();
  const pkg = useLivePackage(propPkg);
  if (!pkg) return null;
  const wa = whatsappUrl(
    `Assalam-o-Alaikum ${settings.siteName}! I am interested in the package "${pkg.name}" (${pkg.nights}N/${pkg.days}D, starting ${formatINR(pkg.price)}). Please share availability, itinerary and total quote.`
  );
  const discount = pkg.originalPrice && pkg.originalPrice > pkg.price ? Math.round(((pkg.originalPrice - pkg.price) / pkg.originalPrice) * 100) : 0;
  const bookingHref = `/booking?packageId=${pkg.id}&package=${encodeURIComponent(pkg.name)}`;

  return (
    <article className="lux-card group flex flex-col transition duration-300 hover:-translate-y-1.5 hover:shadow-luxury">
      <div className="relative aspect-[16/11] overflow-hidden bg-brand/10">
        <Link href={packageDetailHref(pkg.slug)} className="block h-full w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imgSrc(pkg.image)} alt={pkg.name} loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        </Link>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
        <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-brand/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">
            {pkg.category.replace(' packages', '').replace(' tours', '').replace('Kashmir ', '')}
          </span>
          {pkg.badge && (
            <span className="rounded-full bg-gold px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow">
              {pkg.badge}
            </span>
          )}
        </div>
        <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs font-semibold text-white">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1 backdrop-blur">
            <Clock className="h-3.5 w-3.5 text-gold" /> {pkg.nights} Nights / {pkg.days} Days
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-brand">
            <Star className="h-3.5 w-3.5 fill-gold text-gold" /> {pkg.rating.toFixed(1)}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <Link href={packageDetailHref(pkg.slug)} className="font-serif text-2xl font-bold leading-snug text-brand transition group-hover:text-[#9A7123]">
          {pkg.name}
        </Link>
        {pkg.route && (
          <p className="mt-2 flex items-start gap-1.5 text-xs font-semibold text-slate-500">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" /> {pkg.route}
          </p>
        )}
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-600">{pkg.shortDescription}</p>

        <div className="mt-4 space-y-1.5 rounded-2xl bg-slate-50 p-3 text-xs text-slate-600">
          <div className="flex items-center gap-2"><BedDouble className="h-3.5 w-3.5 text-brand" /><span className="truncate font-medium">{pkg.hotelCategory} accommodation</span></div>
          <div className="flex items-center gap-2"><Car className="h-3.5 w-3.5 text-brand" /><span className="truncate font-medium">{pkg.transportDetails.split('—')[0].slice(0, 52)}</span></div>
          <div className="flex items-center gap-2"><Utensils className="h-3.5 w-3.5 text-brand" /><span className="line-clamp-1 font-medium">{pkg.meals.split('.')[0].slice(0, 52)}</span></div>
        </div>

        <div className="mt-5 flex items-end justify-between border-t border-slate-100 pt-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Starting from</p>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-3xl font-bold text-brand">{formatINR(pkg.price)}</span>
              {pkg.originalPrice && pkg.originalPrice > pkg.price && (
                <span className="text-xs font-medium text-slate-400 line-through">{formatINR(pkg.originalPrice)}</span>
              )}
            </div>
            <p className="text-[11px] text-slate-500">per person on twin sharing</p>
          </div>
          {discount > 0 && (
            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">Save {discount}%</span>
          )}
        </div>

        <div className="mt-5 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <Link href={packageDetailHref(pkg.slug)} className="btn-outline px-3 py-2.5 text-xs">
              View Details
            </Link>
            <Link href={bookingHref} className="btn-gold px-3 py-2.5 text-xs">
              Book Now
            </Link>
          </div>
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-bold text-[#13833d] transition hover:bg-[#25D366]/10"
            >
              <WhatsappIcon size={15} /> Enquire on WhatsApp
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const { whatsappUrl, settings } = useSiteSettings();
  const wa = whatsappUrl(
    `Assalam-o-Alaikum ${settings.siteName}! I would like to book/enquire about ${vehicle.name} for Kashmir sightseeing and transfers. Please share availability and total fare.`
  );

  return (
    <article className="lux-card group flex flex-col transition hover:-translate-y-1 hover:shadow-luxury">
      <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden bg-gradient-to-b from-white to-slate-100 p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imgSrc(vehicle.image)} alt={vehicle.name} loading="lazy" decoding="async" className="h-full w-full object-contain transition duration-500 group-hover:scale-105" />
        <span className="absolute left-4 top-4 rounded-full bg-brand px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
          {vehicle.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-serif text-2xl font-bold leading-tight text-brand">{vehicle.name}</h3>
        <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5"><Users className="h-3.5 w-3.5 text-brand" /> {vehicle.seats} Passengers</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5"><Luggage className="h-3.5 w-3.5 text-brand" /> {vehicle.luggage} Bags</span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">{vehicle.description}</p>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {vehicle.features.slice(0, 4).map((f) => (
            <span key={f} className="rounded-lg bg-emerald-50/80 px-2.5 py-1 text-[11px] font-medium text-brand">{f}</span>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-3 border-t border-slate-100 pt-4">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Full-day sightseeing (8–10 hrs)</p>
            <p className="font-serif text-2xl font-bold text-brand">{formatINR(vehicle.pricePerDay)} <span className="font-sans text-xs font-medium text-slate-500">/ day*</span></p>
          </div>
          <div className="text-right text-xs text-slate-500">
            Airport pickup<br /><span className="font-bold text-slate-800">from {formatINR(vehicle.airportPickupPrice)}</span>
          </div>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-slate-400">*Indicative standard rates. Peak snow dates and outstation routes (e.g. Gurez, offbeat circuit) quoted individually.</p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Link
            href={`/booking?enquiryType=transport&vehicle=${encodeURIComponent(vehicle.name)}&package=${encodeURIComponent('Private Cab: ' + vehicle.name)}`}
            className="btn-primary flex-1 px-3 py-2.5 text-xs"
          >
            <Car className="h-3.5 w-3.5" /> Booking Enquiry
          </Link>
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp enquire for ${vehicle.name}`} className="inline-flex items-center gap-1.5 rounded-full border border-[#25D366]/40 bg-[#25D366]/10 px-4 py-2.5 text-xs font-bold text-[#13833d] hover:bg-[#25D366] hover:text-white">
              <WhatsappIcon size={15} /> WhatsApp
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function HotelCard({ hotel }: { hotel: Hotel }) {
  const { whatsappUrl, settings } = useSiteSettings();
  const imgs = hotel.images.length ? hotel.images : ['/images/hotels/room-warm-mountain.webp'];
  const [idx, setIdx] = useState(0);
  const current = imgs[idx % imgs.length];
  const wa = whatsappUrl(
    `Assalam-o-Alaikum ${settings.siteName}! I would like to check availability and best prices for "${hotel.name}" (${hotel.category}, ${hotel.location}).`
  );

  return (
    <article className="lux-card group flex flex-col transition hover:-translate-y-1 hover:shadow-luxury">
      <div className="relative aspect-[16/10] overflow-hidden bg-brand/10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imgSrc(current)} alt={`${hotel.name} — ${hotel.category} in ${hotel.location}`} loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        <div className="absolute left-4 top-4 flex items-center gap-1 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-brand">
          <MapPin className="h-3 w-3 text-gold" /> {hotel.location}
        </div>
        <div className="absolute right-4 top-4 rounded-full bg-brand/90 px-3 py-1 text-[11px] font-bold text-gold">
          {hotel.category}
        </div>
        {imgs.length > 1 && (
          <div className="absolute bottom-3 left-4 flex gap-1.5">
            {imgs.map((img, i) => (
              <button
                key={img + i}
                type="button"
                onClick={() => setIdx(i)}
                aria-label={`Show photo ${i + 1} of ${hotel.name}`}
                className={`h-2.5 rounded-full transition-all ${i === idx % imgs.length ? 'w-6 bg-gold' : 'w-2.5 bg-white/80 hover:bg-white'}`}
              />
            ))}
          </div>
        )}
        <div className="absolute bottom-2 right-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-brand">
          <Star className="h-3.5 w-3.5 fill-gold text-gold" /> {hotel.rating.toFixed(1)} <span className="font-normal text-slate-400">({hotel.reviewsCount})</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-0.5 text-gold" aria-label={`${hotel.stars} star category`}>
          {Array.from({ length: Math.min(5, Math.max(1, hotel.stars)) }).map((_, i) => (
            <Star key={i} className="h-3.5 w-3.5 fill-gold" />
          ))}
          <span className="ml-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Representative Category</span>
        </div>
        <h3 className="mt-2 font-serif text-2xl font-bold leading-snug text-brand">{hotel.name}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">{hotel.description}</p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {hotel.facilities.slice(0, 5).map((f) => (
            <span key={f} className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700">
              <Wifi className="hidden h-3 w-3 text-brand" /> {f}
            </span>
          ))}
        </div>

        {hotel.roomCategories.length > 0 && (
          <div className="mt-4 rounded-2xl bg-slate-50 p-3 text-xs">
            <p className="mb-1.5 font-bold uppercase tracking-wider text-[10px] text-slate-500">Room categories</p>
            {hotel.roomCategories.slice(0, 2).map((rc) => (
              <div key={rc.name} className="flex items-center justify-between py-0.5 text-slate-700">
                <span className="font-medium">{rc.name} <span className="text-slate-400">· {rc.occupancy}</span></span>
                <span className="font-bold text-brand">{formatINR(rc.price)}</span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-5 flex items-end justify-between border-t border-slate-100 pt-4">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-400">Indicative from</p>
            <p className="font-serif text-3xl font-bold text-brand">{formatINR(hotel.pricePerNight)}<span className="font-sans text-xs font-normal text-slate-500"> / night</span></p>
          </div>
        </div>
        <p className="mt-1 text-[11px] text-slate-400">Sample showcase listing — exact partner hotel name, current photos and room confirmation are shared in your written quote before payment.</p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Link
            href={`/booking?enquiryType=hotel&hotel=${encodeURIComponent(hotel.name)}&hotelCategory=${encodeURIComponent(hotel.category)}&destination=${encodeURIComponent(hotel.location)}`}
            className="btn-gold flex-1 px-3 py-2.5 text-xs"
          >
            Booking Enquiry
          </Link>
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366]/12 px-3.5 py-2.5 text-xs font-bold text-[#13833d] hover:bg-[#25D366] hover:text-white">
              <WhatsappIcon size={15} /> WhatsApp
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function IconForCategory({ name }: { name: string }) {
  const n = name.toLowerCase();
  if (n.includes('honeymoon')) return <Heart className="h-5 w-5" />;
  if (n.includes('luxury')) return <Sparkles className="h-5 w-5" />;
  if (n.includes('adventure')) return <Mountain className="h-5 w-5" />;
  if (n.includes('snow')) return <Snowflake className="h-5 w-5" />;
  return <Check className="h-5 w-5" />;
}
