'use client';

import Link from 'next/link';
import { Phone } from 'lucide-react';
import { useSiteSettings } from './settings-provider';
import { WhatsappIcon } from '@/components/social-icons';
import { buildPhoneTelHref } from '@/lib/site-utils';

export function AboutCtaButtons() {
  const { whatsappUrl, settings } = useSiteSettings();
  const wa = whatsappUrl();
  return (
    <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
      <Link href="/booking" className="btn-gold">Plan Your Trip With Us</Link>
      {wa && (
        <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-bold text-white">
          <WhatsappIcon size={18} /> WhatsApp Us
        </a>
      )}
      {settings.contactPhone && (
        <a href={buildPhoneTelHref(settings.contactPhone)} className="btn-outline">
          <Phone className="h-4 w-4" /> Call Us
        </a>
      )}
    </div>
  );
}
