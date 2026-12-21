'use client';

import Link from 'next/link';

import { ShieldCheck, Phone, Clock, FileCheck2, MessageCircle, Sparkles } from 'lucide-react';
import { useSiteSettings } from './settings-provider';
import { WhatsappIcon } from '@/components/social-icons';
import { buildPhoneTelHref } from '@/lib/site-utils';

export function BookingSidePanel() {
  const { settings, whatsappUrl } = useSiteSettings();
  const wa = whatsappUrl('Assalam-o-Alaikum! I am on your Booking page and would like help planning my Kashmir trip.');

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-brand p-6 text-white shadow-luxury sm:p-7 lattice-dark">
        <ShieldCheck className="h-8 w-8 text-gold" />
        <h2 className="mt-4 font-serif text-2xl font-bold">Your Journey, Our Responsibility.</h2>
        <p className="mt-2 text-xs leading-relaxed text-white/75">
          Every booking enquiry is handled personally by our Kashmir team — never by bots or call-centre scripts.
        </p>
        <div className="mt-6 space-y-3">
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] py-3 text-xs font-bold text-white hover:brightness-105">
              <WhatsappIcon size={17} /> Discuss on WhatsApp
            </a>
          )}
          {settings.contactPhone && (
            <a href={buildPhoneTelHref(settings.contactPhone)} className="flex w-full items-center justify-center gap-2 rounded-full bg-white/10 py-3 text-xs font-bold text-white ring-1 ring-white/25 hover:bg-white hover:text-brand">
              <Phone className="h-4 w-4" /> {settings.contactPhone}
            </a>
          )}
        </div>
      </div>

      <div className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-card">
        <h3 className="font-serif text-2xl font-bold text-brand">How Booking Works</h3>
        <ul className="mt-5 space-y-4 text-xs leading-relaxed text-slate-600 sm:text-sm">
          <li className="flex items-start gap-3">
            <FileCheck2 className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
            <span><strong className="text-slate-800">1. Share Your Preferences.</strong> Tell us dates, travellers, hotel style and special needs.</span>
          </li>
          <li className="flex items-start gap-3">
            <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
            <span><strong className="text-slate-800">2. Receive a Tailored Quote.</strong> Get hotel options, vehicle details and itemised price via phone/email.</span>
          </li>
          <li className="flex items-start gap-3">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
            <span><strong className="text-slate-800">3. Confirm at Your Pace.</strong> Pay booking advance only after you approve the written itinerary and voucher.</span>
          </li>
          <li className="flex items-start gap-3">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
            <span><strong className="text-slate-800">4. Welcome to Kashmir!</strong> We look after your transfers, stays and valley experiences on ground.</span>
          </li>
        </ul>
      </div>

      <div className="rounded-3xl bg-[#FBF8F0] p-6 text-xs leading-relaxed text-slate-600 ring-1 ring-gold/25">
        <strong className="text-brand">Need Help Before Booking?</strong>
        <p className="mt-2">Unsure whether March or December is better? Wondering how high-altitude trips work for seniors? Use our <Link href="/destinations" className="font-bold text-brand underline">16 Destination Guides</Link> or browse our <Link href="/blog" className="font-bold text-brand underline">Travel Stories &amp; Tips</Link> for honest local advice.</p>
      </div>
    </div>
  );
}
