'use client';

import { imgSrc, IS_STATIC_SITE, formatDateReadable, buildPhoneTelHref } from '@/lib/site-utils';
import { submitPagesEnquiry } from '@/lib/pages-live';
import { useLivePackagesList, useLiveDestinationsList } from './use-pages-live';


import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Copy, Check, Loader2, Calendar, Users, Phone, Mail, User, MapPin, MessageSquare, Sparkles, Send } from 'lucide-react';
import { HOTEL_CATEGORIES_FORM } from '@/lib/permissions';
import type { TourPackage, Destination } from '@/lib/queries';
import { useSiteSettings } from './settings-provider';
import { WhatsappIcon } from '@/components/social-icons';

export interface BookingPrefill {
  packageId?: string;
  package?: string;
  destination?: string;
  hotel?: string;
  hotelCategory?: string;
  vehicle?: string;
  enquiryType?: string;
  special?: string;
  datesHint?: string;
}

interface EnquiryResult {
  reference: string;
  emailStatus: string;
  whatsappUrl: string;
  summary: {
    name: string;
    arrival_date: string;
    departure_date: string;
    adults: number;
    children: number;
    preferred_destination: string;
    package_name: string;
    hotel_category: string;
    selected_hotel: string;
    selected_vehicle: string;
    enquiry_type: string;
  };
}

export function BookingForm({
  packages: initialPackagesProp,
  destinations: initialDestinationsProp,
  prefill = {},
  mode = 'booking'
}: {
  packages: TourPackage[];
  destinations: Destination[];
  prefill?: BookingPrefill;
  mode?: 'booking' | 'contact';
}) {
  const { settings, whatsappUrl } = useSiteSettings();
  const isContact = mode === 'contact';
  const initialPackages = useLivePackagesList(initialPackagesProp);
  const initialDestinations = useLiveDestinationsList(initialDestinationsProp);
  const [liveSaved, setLiveSaved] = useState(false);

  const findInitialPkg = useMemo(() => {
    const byId = prefill.packageId ? initialPackages.find((p) => String(p.id) === String(prefill.packageId)) : undefined;
    if (byId) return byId;
    if (prefill.package) {
      return initialPackages.find(
        (p) =>
          p.name.toLowerCase() === prefill.package!.toLowerCase() ||
          p.slug.toLowerCase() === prefill.package!.toLowerCase() ||
          prefill.package!.toLowerCase().includes(p.slug.toLowerCase())
      );
    }
    return undefined;
  }, [initialPackages, prefill]);

  const defaultType = prefill.enquiryType === 'transport' || prefill.enquiryType === 'hotel' ? prefill.enquiryType : 'tour';

  const [form, setForm] = useState({
    enquiry_type: isContact ? 'contact' : defaultType,
    name: '',
    phone: '',
    email: '',
    arrival_date: '',
    departure_date: '',
    adults: 2,
    children: 0,
    preferred_destination: prefill.destination || '',
    package_id: findInitialPkg ? String(findInitialPkg.id) : '',
    package_name: findInitialPkg ? findInitialPkg.name : prefill.package || '',
    hotel_category: prefill.hotelCategory || '3★ Deluxe',
    selected_hotel: prefill.hotel || '',
    selected_vehicle: prefill.vehicle || '',
    special_requirements: prefill.special
      ? prefill.special
      : prefill.vehicle
        ? `Interested in booking the vehicle: ${prefill.vehicle}. Please share availability and driver-inclusive rates.`
        : prefill.hotel
          ? `Interested in accommodation at/like: ${prefill.hotel}.`
          : '',
    message: '',
    company_website: ''
  });
  const [formStartedAt, setFormStartedAt] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [result, setResult] = useState<EnquiryResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [destOptions, setDestOptions] = useState<string[]>(() => initialDestinations.map((d) => d.name));
  const [staticSent, setStaticSent] = useState(false);
  const [staticWa, setStaticWa] = useState('');
  const [staticMailto, setStaticMailto] = useState('');

  useEffect(() => {
    setFormStartedAt(Date.now());
  }, []);

  useEffect(() => {
    setDestOptions(initialDestinations.map((d) => d.name));
  }, [initialDestinations]);

  useEffect(() => {
    const byId = prefill.packageId ? initialPackages.find((p) => String(p.id) === String(prefill.packageId)) : undefined;
    if (byId) {
      setForm((f) => ({ ...f, package_id: String(byId.id), package_name: byId.name }));
    }
  }, [initialPackages, prefill.packageId]);

  // Static hosting (GitHub Pages): pre-fill form from query params in the browser
  useEffect(() => {
    if (!IS_STATIC_SITE) return;
    const q = new URLSearchParams(window.location.search);
    const get = (k: string) => (q.get(k) || '').slice(0, 250);
    const packageId = get('packageId');
    const pkgName = get('package');
    const matched = packageId
      ? initialPackages.find((p) => String(p.id) === packageId)
      : pkgName
        ? initialPackages.find((p) => p.name.toLowerCase() === pkgName.toLowerCase() || p.slug.toLowerCase() === pkgName.toLowerCase())
        : undefined;
    const et = get('enquiryType');
    setForm((prev) => ({
      ...prev,
      enquiry_type: isContact ? 'contact' : (et === 'transport' || et === 'hotel' ? et : (prev.package_id || matched ? 'tour' : prev.enquiry_type)),
      preferred_destination: get('destination') || prev.preferred_destination,
      package_id: matched ? String(matched.id) : prev.package_id,
      package_name: matched ? matched.name : (pkgName || prev.package_name),
      hotel_category: get('hotelCategory') || prev.hotel_category,
      selected_hotel: get('hotel') || prev.selected_hotel,
      selected_vehicle: get('vehicle') || prev.selected_vehicle,
      special_requirements: get('special') || prev.special_requirements
    }));
  }, [initialPackages, isContact]);

  // Refresh packages and destinations from live API so disabled/changed items reflect right away
  useEffect(() => {
    if (IS_STATIC_SITE) return;
    fetch('/api/public/catalog', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (d && Array.isArray(d.destinations)) setDestOptions(d.destinations.map((x: { name: string }) => x.name));
      })
      .catch(() => {});
  }, []);

  const set = (key: keyof typeof form, val: string | number) => {
    setForm((f) => {
      const next = { ...f, [key]: val };
      if (key === 'package_id') {
        const pkg = initialPackages.find((p) => String(p.id) === String(val));
        if (pkg) {
          next.package_name = pkg.name;
          if (!next.preferred_destination || next.preferred_destination === '') next.preferred_destination = pkg.route.split(/[-–—]/)[0].trim() || '';
        } else {
          next.package_name = '';
        }
      }
      return next;
    });
    setFieldErrors((fe) => ({ ...fe, [key]: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (IS_STATIC_SITE) {
      if (form.company_website) return;
      if (!form.name.trim()) {
        setError('Please enter your full name so we know who to address.');
        return;
      }
      if (!form.phone.trim()) {
        setError('Please enter your mobile / WhatsApp number so our team can reach you.');
        return;
      }
      setError('');
      const lines = [
        `Assalam-o-Alaikum ${settings.siteName}!`,
        isContact ? 'I have an enquiry from your website.' : 'I would like to enquire about a Kashmir trip.',
        '',
        `Name: ${form.name.trim()}`,
        `Phone / WhatsApp: ${form.phone.trim()}`
      ];
      if (form.email.trim()) lines.push(`Email: ${form.email.trim()}`);
      if (!isContact) {
        if (form.enquiry_type !== 'tour') lines.push(`Enquiry type: ${form.enquiry_type.toUpperCase()}`);
        if (form.package_name) lines.push(`Package: ${form.package_name}`);
        if (form.preferred_destination) lines.push(`Preferred destination: ${form.preferred_destination}`);
        lines.push(`Travellers: ${form.adults} adult(s)${form.children > 0 ? `, ${form.children} child(ren)` : ''}`);
        if (form.arrival_date) lines.push(`Arrival date: ${formatDateReadable(form.arrival_date)}`);
        if (form.departure_date) lines.push(`Departure date: ${formatDateReadable(form.departure_date)}`);
        if (form.hotel_category) lines.push(`Hotel preference: ${form.hotel_category}`);
        if (form.selected_hotel) lines.push(`Hotel: ${form.selected_hotel}`);
        if (form.selected_vehicle) lines.push(`Vehicle: ${form.selected_vehicle}`);
      }
      const extraMsg = (isContact ? form.message : form.special_requirements).trim();
      if (extraMsg) lines.push(`Notes / Requests: ${extraMsg}`);
      const message = lines.join('\n');
      const waUrl = whatsappUrl(message);
      const mailto = settings.contactEmail
        ? `mailto:${settings.contactEmail}?subject=${encodeURIComponent(isContact ? `Website enquiry from ${form.name.trim()}` : `Kashmir trip enquiry from ${form.name.trim()}`)}&body=${encodeURIComponent(message)}`
        : '';
      const savedOk = await submitPagesEnquiry({
        kind: isContact ? 'contact' : 'booking',
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        package_name: isContact ? '' : form.package_name,
        destination: form.preferred_destination,
        arrival_date: isContact ? '' : form.arrival_date,
        departure_date: isContact ? '' : form.departure_date,
        adults: Number(form.adults || 2),
        children: Number(form.children || 0),
        hotel_category: form.hotel_category,
        message: extraMsg || message
      });
      setLiveSaved(savedOk);
      setStaticWa(waUrl);
      setStaticMailto(mailto);
      setStaticSent(true);
      setSubmitting(false);
      if (waUrl) window.open(waUrl, '_blank', 'noopener,noreferrer');
      window.setTimeout(() => document.getElementById('enquiry-form-card')?.scrollIntoView({ behavior: 'smooth' }), 100);
      return;
    }
    setSubmitting(true);
    setError('');
    setFieldErrors({});

    try {
      const payload = {
        ...form,
        enquiry_type: isContact ? 'contact' : form.enquiry_type,
        package_id: !isContact && form.package_id ? Number(form.package_id) : null,
        message: isContact ? form.message || form.special_requirements : form.special_requirements,
        special_requirements: isContact ? '' : form.special_requirements,
        form_started_at: formStartedAt
      };
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'Please review your details and try again.');
        if (Array.isArray(data.issues)) {
          const map: Record<string, string> = {};
          for (const i of data.issues) {
            const k = String(i.field || '').split('.')[0];
            if (k && !map[k]) map[k] = i.message;
          }
          setFieldErrors(map);
        }
      } else {
        setResult({
          reference: data.reference,
          emailStatus: data.emailStatus || 'not_configured',
          whatsappUrl: data.whatsappUrl || '',
          summary: data.summary
        });
        window.scrollTo({ top: Math.max(0, document.getElementById('enquiry-form-card')?.offsetTop ? (document.getElementById('enquiry-form-card')?.offsetTop || 0) - 120 : 0), behavior: 'smooth' });
      }
    } catch {
      setError('We could not connect to the server. Please check your internet connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setStaticSent(false);
    setLiveSaved(false);
    setStaticWa('');
    setResult(null);
    setError('');
    setCopied(false);
    setFormStartedAt(Date.now());
    setForm((f) => ({ ...f, name: '', phone: '', email: '', message: '', special_requirements: '' }));
  };

  const copyRef = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.reference);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // ignore
    }
  };

  if (IS_STATIC_SITE && staticSent) {
    return (
      <div id="enquiry-form-card" className="rounded-3xl border border-gold/30 bg-white p-7 shadow-luxury sm:p-10">
        <div className="flex flex-col items-start gap-5 sm:flex-row">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-gold">Ready to Send</p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-brand sm:text-4xl">
              Thank you, {form.name.trim().split(' ')[0] || 'Traveller'}!
            </h2>
            <p className="mt-3 leading-relaxed text-slate-600">
              {staticWa
                ? 'We have opened WhatsApp with your trip details pre-filled — simply press Send in WhatsApp and our Kashmir travel specialist will reply to you personally.'
                : 'Please tap the button below to send your enquiry directly to us by email, and our Kashmir travel specialist will reply to you personally.'}
            </p>
            <p className="mt-3 rounded-xl bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600">
              {liveSaved
                ? 'Your enquiry has been recorded in our team\'s online enquiries list, and WhatsApp has been prepared with your details. For the fastest personal reply, press Send in WhatsApp now.'
                : 'Note: This website runs on static GitHub Pages hosting, so enquiries are sent straight to the business team via WhatsApp or email rather than saved in an online booking database.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {staticWa && (
                <a href={staticWa} target="_blank" rel="noopener noreferrer" className="btn-primary inline-flex items-center gap-2">
                  <WhatsappIcon size={18} /> Open WhatsApp &amp; Send
                </a>
              )}
              {staticMailto && (
                <a href={staticMailto} className={staticWa ? 'btn-outline inline-flex items-center gap-2' : 'btn-primary inline-flex items-center gap-2'}>
                  <Mail className="h-4 w-4" /> Send by Email
                </a>
              )}
              <button type="button" onClick={reset} className="btn-outline">Send Another Enquiry</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (result) {
    const isContactRes = result.summary.enquiry_type === 'contact';
    const directWa = settings.whatsappEnabled && result.whatsappUrl;
    return (
      <div id="enquiry-form-card" className="rounded-3xl border border-gold/30 bg-white p-7 shadow-luxury sm:p-10">
        <div className="flex flex-col items-start gap-5 sm:flex-row">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <div className="flex-1">
            <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-gold">{isContactRes ? 'Message Received' : 'Enquiry Successfully Saved'}</p>
            <h2 className="mt-1 font-serif text-3xl font-bold text-brand sm:text-4xl">
              Thank you, {result.summary.name.split(' ')[0] || 'Traveller'}!
            </h2>
            <p className="mt-3 leading-relaxed text-slate-600">
              {isContactRes
                ? `Your message has been recorded in our ${settings.siteName} enquiry register. Our team will reply to you on your mobile number or email address.`
                : 'Your booking enquiry is saved in our system. A Kashmir travel specialist from our team will review your dates and preferences and prepare a personalised quotation.'}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border-2 border-dashed border-gold/50 bg-[#FBF8F0] p-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Your Reference Number</p>
                <p className="font-mono text-xl font-extrabold tracking-wider text-brand sm:text-2xl">{result.reference}</p>
              </div>
              <button
                type="button"
                onClick={copyRef}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-brand shadow-sm ring-1 ring-emerald-900/10 transition hover:bg-brand hover:text-white"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />} {copied ? 'Copied!' : 'Copy Reference'}
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl bg-slate-50 p-5 text-sm sm:grid-cols-2">
              {!isContactRes && (
                <>
                  <div><span className="text-slate-400">Travel Dates:</span><br /><strong className="text-slate-800">{formatDateReadable(result.summary.arrival_date)} → {formatDateReadable(result.summary.departure_date)}</strong></div>
                  <div><span className="text-slate-400">Travellers:</span><br /><strong className="text-slate-800">{result.summary.adults} Adult(s), {result.summary.children} Child(ren)</strong></div>
                </>
              )}
              {(result.summary.package_name || result.summary.selected_hotel || result.summary.selected_vehicle) && (
                <div className="sm:col-span-2">
                  <span className="text-slate-400">Selection:</span><br />
                  <strong className="text-slate-800">
                    {[result.summary.package_name, result.summary.selected_hotel, result.summary.selected_vehicle].filter(Boolean).join(' · ')}
                  </strong>
                </div>
              )}
              <div><span className="text-slate-400">Hotel Category:</span><br /><strong className="text-slate-800">{result.summary.hotel_category || 'To be advised'}</strong></div>
              <div><span className="text-slate-400">Destination:</span><br /><strong className="text-slate-800">{result.summary.preferred_destination || 'Kashmir (customised)'}</strong></div>
            </div>

            <div className="mt-4 rounded-xl border border-emerald-900/10 bg-emerald-50/50 px-4 py-3 text-xs leading-relaxed text-slate-600">
              {result.emailStatus === 'sent' ? (
                <>✓ A confirmation email has been sent to your registered email address.</>
              ) : result.emailStatus === 'failed' ? (
                <>Your enquiry is safely saved. Our automated email delivery is temporarily unavailable, so our team will contact you directly on your phone number or WhatsApp.</>
              ) : (
                <>Your enquiry is safely saved. Keep this reference number handy when speaking with our team — we will reach you directly on your phone or email.</>
              )}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {directWa && (
                <a href={result.whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#1ebe58]">
                  <WhatsappIcon size={19} /> Send Enquiry on WhatsApp Now
                </a>
              )}
              {settings.contactPhone && (
                <a href={buildPhoneTelHref(settings.contactPhone)} className="btn-outline">
                  <Phone className="h-4 w-4" /> Call {settings.contactPhone}
                </a>
              )}
              <button type="button" onClick={reset} className="btn-outline">
                Submit Another Enquiry
              </button>
              <Link href="/packages" className="px-3 py-2 text-sm font-bold text-brand hover:underline">
                Continue Exploring Packages →
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      id="enquiry-form-card"
      onSubmit={handleSubmit}
      noValidate
      className="relative rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-luxury sm:p-8 lg:p-10"
    >
      {/* Honeypot field — invisible to humans */}
      <div style={{ position: 'absolute', left: '-9999px', top: '-9999px', width: '1px', height: '1px', overflow: 'hidden' }} aria-hidden="true">
        <label htmlFor="company_website_hp">Company Website</label>
        <input
          id="company_website_hp"
          name="company_website"
          type="text"
          value={form.company_website}
          onChange={(e) => set('company_website', e.target.value)}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#9A7123]">{isContact ? 'Write to Our Kashmir Team' : 'Personalised Quote · No Advance Needed to Enquire'}</p>
          <h2 className="mt-1 font-serif text-2xl font-bold text-brand sm:text-3xl">{isContact ? 'Send Us a Message' : 'Plan Your Dream Kashmir Holiday'}</h2>
        </div>
        {settings.whatsappEnabled && (
          <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">Response usually within a few hours</span>
        )}
      </div>

      {error && (
        <div role="alert" className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="enq-name" className="field-label">Full Name *</label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
            <input id="enq-name" type="text" required maxLength={90} value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Your full name" className={`field-input pl-10 ${fieldErrors.name ? 'border-red-400' : ''}`} />
          </div>
          {fieldErrors.name && <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>}
        </div>

        <div>
          <label htmlFor="enq-phone" className="field-label">Mobile Number *</label>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
            <input id="enq-phone" type="tel" required maxLength={25} value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="e.g. +91 98765 43210" className={`field-input pl-10 ${fieldErrors.phone ? 'border-red-400' : ''}`} />
          </div>
          {fieldErrors.phone && <p className="mt-1 text-xs text-red-600">{fieldErrors.phone}</p>}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="enq-email" className="field-label">Email Address *</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
            <input id="enq-email" type="email" required maxLength={150} value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="you@example.com" className={`field-input pl-10 ${fieldErrors.email ? 'border-red-400' : ''}`} />
          </div>
          {fieldErrors.email && <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>}
        </div>

        {isContact && (
          <div className="sm:col-span-2">
            <label htmlFor="enq-message" className="field-label">Your Message or Question *</label>
            <div className="relative">
              <MessageSquare className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
              <textarea id="enq-message" rows={5} required maxLength={3000} value={form.message} onChange={(e) => set('message', e.target.value)} placeholder={`Tell us how we can help — planning a honeymoon, hotel question, transport query, special request…`} className={`field-input pl-10 ${fieldErrors.message ? 'border-red-400' : ''}`} />
            </div>
            {fieldErrors.message && <p className="mt-1 text-xs text-red-600">{fieldErrors.message}</p>}
          </div>
        )}

        {!isContact && (
          <>
            <div>
              <label htmlFor="enq-arrival" className="field-label">Arrival Date *</label>
              <div className="relative">
                <input id="enq-arrival" type="date" required value={form.arrival_date} onChange={(e) => set('arrival_date', e.target.value)} className={`field-input ${fieldErrors.arrival_date ? 'border-red-400' : ''}`} />
              </div>
              {fieldErrors.arrival_date && <p className="mt-1 text-xs text-red-600">{fieldErrors.arrival_date}</p>}
            </div>
            <div>
              <label htmlFor="enq-departure" className="field-label">Departure Date *</label>
              <input id="enq-departure" type="date" required value={form.departure_date} min={form.arrival_date || undefined} onChange={(e) => set('departure_date', e.target.value)} className={`field-input ${fieldErrors.departure_date ? 'border-red-400' : ''}`} />
              {fieldErrors.departure_date && <p className="mt-1 text-xs text-red-600">{fieldErrors.departure_date}</p>}
            </div>

            <div>
              <label htmlFor="enq-adults" className="field-label">Number of Adults *</label>
              <div className="relative">
                <Users className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input id="enq-adults" type="number" min={1} max={60} required value={form.adults} onChange={(e) => set('adults', Math.max(0, Math.min(60, Number(e.target.value))))} className={`field-input pl-10 ${fieldErrors.adults ? 'border-red-400' : ''}`} />
              </div>
              {fieldErrors.adults && <p className="mt-1 text-xs text-red-600">{fieldErrors.adults}</p>}
            </div>

            <div>
              <label htmlFor="enq-children" className="field-label">Number of Children (below 12 yrs)</label>
              <input id="enq-children" type="number" min={0} max={40} value={form.children} onChange={(e) => set('children', Math.max(0, Math.min(40, Number(e.target.value))))} className="field-input" />
            </div>

            <div>
              <label htmlFor="enq-dest" className="field-label">Preferred Destination</label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input id="enq-dest" list="dest-suggestions" maxLength={200} value={form.preferred_destination} onChange={(e) => set('preferred_destination', e.target.value)} placeholder="e.g. Srinagar, Gulmarg, Pahalgam…" className="field-input pl-10" />
                <datalist id="dest-suggestions">
                  {destOptions.map((d) => <option key={d} value={d} />)}
                </datalist>
              </div>
            </div>

            <div>
              <label htmlFor="enq-package" className="field-label">Tour Package</label>
              <select id="enq-package" value={form.package_id} onChange={(e) => set('package_id', e.target.value)} className="field-input">
                <option value="">Custom Tour / Not sure yet (we’ll suggest)</option>
                {initialPackages.map((p) => (
                  <option key={p.id} value={String(p.id)}>
                    {p.name} — {p.nights}N/{p.days}D
                  </option>
                ))}
                {prefill.package && !form.package_id && <option value="">{prefill.package}</option>}
              </select>
            </div>

            <div>
              <label htmlFor="enq-hotelcat" className="field-label">Hotel Category</label>
              <select id="enq-hotelcat" value={form.hotel_category} onChange={(e) => set('hotel_category', e.target.value)} className="field-input">
                {HOTEL_CATEGORIES_FORM.map((c) => <option key={c} value={c}>{c}</option>)}
                <option value="Luxury Camps">Luxury Camps</option>
                <option value="Mix of Hotels & Houseboat">Mix of Hotels &amp; Houseboat</option>
              </select>
            </div>

            <div>
              <label htmlFor="enq-type" className="field-label">Enquiry Focus</label>
              <select id="enq-type" value={form.enquiry_type} onChange={(e) => set('enquiry_type', e.target.value)} className="field-input">
                <option value="tour">Complete Tour Package (Stay + Cab + Sightseeing)</option>
                <option value="transport">Transportation / Cab Only</option>
                <option value="hotel">Hotel / Houseboat Booking</option>
              </select>
            </div>

            {(form.selected_vehicle || prefill.vehicle) && (
              <div className="sm:col-span-2 rounded-xl bg-emerald-50 px-4 py-3 text-xs font-semibold text-brand">
                Selected vehicle: {form.selected_vehicle || prefill.vehicle}
              </div>
            )}

            <div className="sm:col-span-2">
              <label htmlFor="enq-special" className="field-label">Special Requirements &amp; Preferences</label>
              <textarea id="enq-special" rows={4} maxLength={2500} value={form.special_requirements} onChange={(e) => set('special_requirements', e.target.value)} placeholder="Honeymoon decorations, senior-friendly itinerary, vegetarian/Jain meals, Gondola tickets, houseboat stay, specific places you want to visit, budget range…" className="field-input" />
            </div>
          </>
        )}
      </div>

      <div className="mt-7 flex flex-col items-start justify-between gap-4 border-t border-slate-100 pt-6 sm:flex-row sm:items-center">
        <p className="max-w-md text-xs leading-relaxed text-slate-500">
          By submitting, you agree to be contacted by {settings.siteName} via phone, email or WhatsApp regarding your enquiry. Submitting an enquiry does <strong>not</strong> charge you anything. Internal notes by our team are never shared publicly.
        </p>
        <button type="submit" disabled={submitting} className="btn-gold shrink-0 px-8 py-4 text-base">
          {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving Enquiry…</> : <><Send className="h-4 w-4" /> {IS_STATIC_SITE ? (isContact ? 'Send Message via WhatsApp' : 'Send Enquiry via WhatsApp') : (isContact ? 'Send Message' : 'Submit Booking Enquiry')}</>}
        </button>
      </div>
    </form>
  );
}
