'use client';

import Link from 'next/link';
import { MapPin, Phone, Mail, Clock, ArrowUpRight } from 'lucide-react';
import { useSiteSettings, BrandMark } from './settings-provider';
import { WhatsappIcon, InstagramIcon, FacebookIcon, YoutubeIcon, LinkedinIcon, TwitterXIcon } from '@/components/social-icons';
import { buildPhoneTelHref, replaceBrandInText, safeWebUrl } from '@/lib/site-utils';

export function SiteFooter() {
  const { settings, whatsappUrl } = useSiteSettings();
  const wa = whatsappUrl();

  const socials = [
    { url: settings.socialFacebook, label: 'Facebook', icon: <FacebookIcon size={18} /> },
    { url: settings.socialInstagram, label: 'Instagram', icon: <InstagramIcon size={18} /> },
    { url: settings.socialYoutube, label: 'YouTube', icon: <YoutubeIcon size={18} /> },
    { url: settings.socialLinkedin, label: 'LinkedIn', icon: <LinkedinIcon size={18} /> },
    { url: settings.socialTwitter, label: 'X (Twitter)', icon: <TwitterXIcon size={16} /> }
  ].filter((s) => Boolean(safeWebUrl(s.url))).map((s) => ({ ...s, url: safeWebUrl(s.url) }));

  return (
    <footer className="lattice-dark bg-[#09261D] text-white/80">
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3">
              <BrandMark className="h-12 w-12" logoUrl={settings.logoUrl} siteName={settings.siteName} />
              <div>
                <div className="font-serif text-lg font-bold leading-tight text-white">{settings.siteName}</div>
                <div className="text-[11px] font-semibold uppercase tracking-widest text-gold">{settings.tagline}</div>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-white/70">{replaceBrandInText(settings.footerAbout || (settings.introText || '').slice(0, 180), settings.siteName)}</p>
            {socials.length > 0 && (
              <div className="flex items-center gap-2.5 pt-1">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit ${settings.siteName} on ${s.label}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/90 transition hover:border-gold hover:bg-gold hover:text-white"
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-serif text-xl font-semibold text-white">Explore</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/" className="transition hover:text-gold">Home</Link></li>
              <li><Link href="/destinations" className="transition hover:text-gold">Destinations</Link></li>
              <li><Link href="/packages" className="transition hover:text-gold">Tour Packages</Link></li>
              <li><Link href="/hotels" className="transition hover:text-gold">Hotels &amp; Stays</Link></li>
              <li><Link href="/transportation" className="transition hover:text-gold">Transportation</Link></li>
              <li><Link href="/booking" className="transition hover:text-gold">Book Your Tour</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-serif text-xl font-semibold text-white">Discover &amp; Read</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/legends-of-kashmir" className="transition hover:text-gold">Legends of Kashmir</Link></li>
              <li><Link href="/blog" className="transition hover:text-gold">Travel Stories &amp; Tips</Link></li>
              <li><Link href="/about" className="transition hover:text-gold">About Us</Link></li>
              <li><Link href="/contact" className="transition hover:text-gold">Contact Us</Link></li>
              <li><Link href="/destination/gurez-valley" className="transition hover:text-gold">Gurez Valley Guide</Link></li>
              <li><Link href="/destination/srinagar" className="transition hover:text-gold">Srinagar Travel Guide</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-serif text-xl font-semibold text-white">Get in Touch</h3>
            <ul className="space-y-3.5 text-sm">
              {settings.businessAddress && (
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <span className="leading-relaxed">{settings.businessAddress}</span>
                </li>
              )}
              {settings.contactPhone && (
                <li>
                  <a href={buildPhoneTelHref(settings.contactPhone)} className="flex items-center gap-3 transition hover:text-gold">
                    <Phone className="h-4 w-4 shrink-0 text-gold" />
                    <span className="font-semibold text-white">{settings.contactPhone}</span>
                  </a>
                </li>
              )}
              {settings.contactEmail && (
                <li>
                  <a href={`mailto:${settings.contactEmail}`} className="flex items-center gap-3 break-all transition hover:text-gold">
                    <Mail className="h-4 w-4 shrink-0 text-gold" />
                    <span>{settings.contactEmail}</span>
                  </a>
                </li>
              )}
              {settings.businessHours && (
                <li className="flex items-start gap-3 text-xs text-white/60">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <span>{settings.businessHours}</span>
                </li>
              )}
            </ul>
            <div className="flex flex-wrap gap-2 pt-2">
              {wa && (
                <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-xs font-bold text-white transition hover:brightness-110">
                  <WhatsappIcon size={15} /> WhatsApp Us
                </a>
              )}
              {safeWebUrl(settings.socialYoutube) && (
                <a href={settings.socialYoutube} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#FF0000] px-4 py-2 text-xs font-bold text-white transition hover:brightness-110">
                  <YoutubeIcon size={14} /> YouTube
                </a>
              )}
              {safeWebUrl(settings.socialInstagram) && (
                <a href={settings.socialInstagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#E1306C] px-4 py-2 text-xs font-bold text-white transition hover:brightness-110">
                  <InstagramIcon size={14} /> Instagram
                </a>
              )}
              <Link href="/contact" className="inline-flex items-center gap-1 rounded-full border border-gold/40 px-4 py-2 text-xs font-semibold text-gold transition hover:bg-gold hover:text-white">
                Contact Page <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row">
          <p>© {new Date().getFullYear()} {settings.siteName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link href="/privacy-policy" className="transition hover:text-gold">Privacy Policy</Link>
            <Link href="/terms-and-conditions" className="transition hover:text-gold">Terms &amp; Conditions</Link>
            <span className="text-gold/80">{settings.footerNote}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
