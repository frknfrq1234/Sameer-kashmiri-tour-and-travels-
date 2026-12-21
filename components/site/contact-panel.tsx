'use client';

import { MapPin, Phone, Mail, Clock, ExternalLink } from 'lucide-react';
import { useSiteSettings } from './settings-provider';
import { WhatsappIcon, InstagramIcon, FacebookIcon, YoutubeIcon, LinkedinIcon, TwitterXIcon } from '@/components/social-icons';
import { buildPhoneTelHref, buildWhatsAppUrl } from '@/lib/site-utils';

function safeExternal(u: string): string | null {
  try {
    const p = new URL(u);
    return p.protocol === 'https:' || p.protocol === 'http:' ? p.toString() : null;
  } catch {
    return null;
  }
}

export function ContactDetailsGrid() {
  const { settings } = useSiteSettings();
  const waUrl = buildWhatsAppUrl({
    whatsapp_enabled: settings.whatsappEnabled,
    whatsapp_country_code: settings.whatsappCountryCode,
    whatsapp_number: settings.whatsappNumber,
    whatsapp_default_message: settings.whatsappDefaultMessage
  });

  const socials = [
    { url: settings.socialFacebook, label: 'Facebook', icon: <FacebookIcon size={18} /> },
    { url: settings.socialInstagram, label: 'Instagram', icon: <InstagramIcon size={18} /> },
    { url: settings.socialYoutube, label: 'YouTube', icon: <YoutubeIcon size={18} /> },
    { url: settings.socialLinkedin, label: 'LinkedIn', icon: <LinkedinIcon size={18} /> },
    { url: settings.socialTwitter, label: 'X', icon: <TwitterXIcon size={15} /> }
  ].filter((s) => Boolean(s.url && s.url.trim()));

  const cards = [
    settings.contactPhone
      ? {
          icon: <Phone className="h-6 w-6" />,
          label: 'Call Us',
          value: settings.contactPhone,
          sub: 'Talk directly to our Kashmir travel desk',
          href: buildPhoneTelHref(settings.contactPhone),
          external: false
        }
      : null,
    waUrl
      ? {
          icon: <WhatsappIcon size={22} />,
          label: 'WhatsApp Us',
          value: `+${settings.whatsappCountryCode} ${settings.whatsappNumber}`,
          sub: 'Chat instantly with our travel planners',
          href: waUrl,
          external: true
        }
      : null,
    settings.contactEmail
      ? {
          icon: <Mail className="h-6 w-6" />,
          label: 'Email Us',
          value: settings.contactEmail,
          sub: 'Send itineraries & group enquiries by email',
          href: `mailto:${settings.contactEmail}`,
          external: false
        }
      : null
  ].filter(Boolean) as { icon: React.ReactNode; label: string; value: string; sub: string; href: string; external: boolean }[];

  return (
    <div className="space-y-6">
      {cards.length > 0 && (
        <div className={`grid grid-cols-1 gap-5 sm:grid-cols-2 ${cards.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'}`}>
          {cards.map((c) => (
            <a
              key={c.label}
              href={c.href}
              target={c.external ? '_blank' : undefined}
              rel={c.external ? 'noopener noreferrer' : undefined}
              className="group flex flex-col rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:shadow-luxury"
            >
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${c.label === 'WhatsApp Us' ? 'bg-[#25D366]/15 text-[#168a43]' : 'bg-brand text-gold'}`}>{c.icon}</div>
              <p className="mt-4 text-xs font-bold uppercase tracking-widest text-slate-400">{c.label}</p>
              <p className="mt-1 break-words text-base font-bold text-brand group-hover:text-gold">{c.value}</p>
              <p className="mt-1 text-xs text-slate-500">{c.sub}</p>
            </a>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-3xl border border-emerald-900/10 bg-white p-6 shadow-card">
          <div className="flex items-start gap-3.5">
            <MapPin className="mt-1 h-5 w-5 shrink-0 text-gold" />
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Business Address</h3>
              <p className="mt-1.5 text-sm font-semibold leading-relaxed text-slate-800">{settings.businessAddress || 'Kashmir, India'}</p>
              {settings.businessHours && (
                <p className="mt-3 flex items-start gap-2 text-xs text-slate-500"><Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" /> {settings.businessHours}</p>
              )}
              {safeExternal(settings.mapsLink) && (
                <a href={settings.mapsLink} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:text-gold">
                  Open in Google Maps / Get Directions <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>

        {socials.length > 0 && (
          <div className="rounded-3xl bg-brand p-6 text-white shadow-card lattice-dark">
            <h3 className="font-serif text-xl font-bold">Follow Our Kashmir Journey</h3>
            <p className="mt-1.5 text-xs text-white/70">Seasonal photographs, valley updates and travel ideas from {settings.siteName}.</p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {socials.map((s) => {
                const u = safeExternal(s.url);
                if (!u) return null;
                return (
                  <a key={s.label} href={u} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-gold">
                    {s.icon} {s.label}
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Google Maps embed — ONLY rendered when mapsEmbedUrl comes from settings and includes google.com/maps */}
      {safeExternal(settings.mapsEmbedUrl) && settings.mapsEmbedUrl.includes('google.com/maps') && (
        <div className="overflow-hidden rounded-3xl border border-emerald-900/10 bg-white shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-900/10 px-5 py-3 text-xs">
            <span className="font-bold text-brand">Find Us in Kashmir</span>
            {safeExternal(settings.mapsLink) && (
              <a href={settings.mapsLink} target="_blank" rel="noopener noreferrer" className="font-semibold text-gold hover:underline">Directions on Google Maps →</a>
            )}
          </div>
          <iframe
            src={settings.mapsEmbedUrl}
            title={`Map showing location of ${settings.siteName}`}
            width="100%"
            height="360"
            style={{ border: 0, display: 'block' }}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      )}
    </div>
  );
}
