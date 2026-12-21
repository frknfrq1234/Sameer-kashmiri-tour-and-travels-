'use client';

import Link from 'next/link';
import { ArrowRight, Phone } from 'lucide-react';
import { useSiteSettings } from './settings-provider';
import { WhatsappIcon } from '@/components/social-icons';
import { buildPhoneTelHref } from '@/lib/site-utils';

export function DestinationEnquireButtons({
  destinationName,
  bookingHref,
  waMessage
}: {
  destinationName: string;
  bookingHref: string;
  waMessage: string;
}) {
  const { whatsappUrl, settings } = useSiteSettings();
  const wa = whatsappUrl(waMessage);

  return (
    <div className="mt-6 space-y-2.5">
      <Link href={bookingHref} className="btn-gold w-full text-xs sm:text-sm">
        Plan a Trip to {destinationName.length > 14 ? 'This Valley' : destinationName} <ArrowRight className="h-4 w-4" />
      </Link>
      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-xs font-bold text-white transition hover:bg-[#1fbf5b] sm:text-sm"
        >
          <WhatsappIcon size={18} /> WhatsApp Enquire
        </a>
      )}
      {settings.contactPhone && (
        <a href={buildPhoneTelHref(settings.contactPhone)} className="btn-outline w-full px-3 py-2.5 text-xs">
          <Phone className="h-3.5 w-3.5" /> Call {settings.contactPhone}
        </a>
      )}
      <p className="pt-1 text-center text-[11px] text-slate-400">Free consultation · Customised itinerary · Clear quotes</p>
    </div>
  );
}

export function PackageEnquireButtons({
  packageName,
  packageId,
  priceLabel
}: {
  packageName: string;
  packageId: number;
  priceLabel: string;
}) {
  const { whatsappUrl, settings } = useSiteSettings();
  const wa = whatsappUrl(
    `Assalam-o-Alaikum ${settings.siteName}! I am interested in booking "${packageName}" (starting ${priceLabel}). Please share available dates and a detailed quote.`
  );

  return (
    <div className="mt-5 space-y-2.5">
      <Link href={`/booking?packageId=${packageId}&package=${encodeURIComponent(packageName)}`} className="btn-gold w-full text-base">
        Book This Package <ArrowRight className="h-4 w-4" />
      </Link>
      {wa && (
        <a href={wa} target="_blank" rel="noopener noreferrer" className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] py-3.5 text-sm font-bold text-white transition hover:brightness-105">
          <WhatsappIcon size={18} /> WhatsApp Enquire
        </a>
      )}
      <Link href={`/booking?packageId=${packageId}&package=${encodeURIComponent(packageName)}&custom=1`} className="block py-1 text-center text-xs font-bold text-brand hover:underline">
        Customise This Package →
      </Link>
    </div>
  );
}
