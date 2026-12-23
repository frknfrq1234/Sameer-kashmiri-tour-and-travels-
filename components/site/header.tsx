'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Phone, Mail, ChevronDown, Mountain, Sparkles, Globe2, Compass, Newspaper, Info, Building2 } from 'lucide-react';
import { useSiteSettings, BrandMark } from './settings-provider';
import { WhatsappIcon, InstagramIcon, FacebookIcon, YoutubeIcon } from '@/components/social-icons';
import { buildPhoneTelHref, safeWebUrl } from '@/lib/site-utils';
import { PACKAGE_CATEGORIES } from '@/lib/permissions';

const NAV_LINKS = [
  { href: '/destinations', label: 'Destinations' },
  { href: '/hotels', label: 'Hotels' },
  { href: '/transportation', label: 'Transport' },
  { href: '/legends-of-kashmir', label: 'Legends' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' }
];

export function SiteHeader() {
  const { settings, whatsappUrl } = useSiteSettings();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pkgDrop, setPkgDrop] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  const waLink = whatsappUrl();

  useEffect(() => {
    setMobileOpen(false);
    setPkgDrop(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
      setTimeout(() => closeBtnRef.current?.focus(), 50);
    } else {
      document.body.style.overflow = '';
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setPkgDrop(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  const closeDrawer = () => {
    setMobileOpen(false);
    setTimeout(() => menuBtnRef.current?.focus(), 30);
  };

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');
  const pkgActive = pathname === '/packages' || pathname.startsWith('/package/');

  return (
    <>
      {/* Top utility bar — all contact details from settings, never hardcoded */}
      <div className="bg-[#09261D] text-white/85 text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 min-w-0">
            <span className="hidden items-center gap-1.5 text-gold sm:inline-flex">
              <Sparkles className="h-3.5 w-3.5" /> {settings.tagline}
            </span>
            <Link href="/blog" className="font-medium text-white/85 transition hover:text-gold">
              Travel Stories &amp; Tips →
            </Link>
          </div>
          <div className="flex items-center gap-4">
            {settings.contactPhone && (
              <a href={buildPhoneTelHref(settings.contactPhone)} className="flex items-center gap-1.5 transition hover:text-gold">
                <Phone className="h-3.5 w-3.5 text-gold" />
                <span className="font-semibold">{settings.contactPhone}</span>
              </a>
            )}
            {settings.contactEmail && (
              <a href={`mailto:${settings.contactEmail}`} className="hidden items-center gap-1.5 transition hover:text-gold md:flex">
                <Mail className="h-3.5 w-3.5 text-gold" />
                <span>{settings.contactEmail}</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Sticky glass navigation */}
      <header
        className={`sticky top-0 z-40 w-full border-b transition-all duration-300 ${
          scrolled ? 'border-emerald-900/10 bg-[#FCFBF8]/95 shadow-md backdrop-blur-xl' : 'border-emerald-900/5 bg-[#FCFBF8] shadow-sm'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" className="group flex items-center gap-3 min-w-0" aria-label={`${settings.siteName} Home`}>
            <BrandMark className="h-11 w-11 shrink-0 sm:h-12 sm:w-12" logoUrl={settings.logoUrl} siteName={settings.siteName} />
            <span className="flex flex-col leading-tight">
              <span className="font-serif text-lg font-bold tracking-wide text-brand sm:text-xl">{settings.siteName}</span>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9C7529] sm:text-[11px]">Discover Paradise on Earth</span>
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-0.5 xl:flex">
            <Link href="/" className={`rounded-full px-3 py-2 text-[13px] font-semibold transition ${pathname === '/' ? 'bg-brand text-white' : 'text-slate-700 hover:bg-brand/5 hover:text-brand'}`}>
              Home
            </Link>
            <div className="relative" onMouseEnter={() => setPkgDrop(true)} onMouseLeave={() => setPkgDrop(false)}>
              <Link
                href="/packages"
                className={`flex items-center gap-1 rounded-full px-3 py-2 text-[13px] font-semibold transition ${pkgActive ? 'bg-brand text-white' : 'text-slate-700 hover:bg-brand/5 hover:text-brand'}`}
              >
                Packages <ChevronDown className="h-3.5 w-3.5" />
              </Link>
              {pkgDrop && (
                <div className="absolute left-0 top-full w-72 pt-2">
                  <div className="rounded-2xl border border-emerald-900/10 bg-white p-2 shadow-xl">
                    <Link href="/packages" className="flex items-center gap-2 rounded-xl bg-brand/5 px-3 py-2.5 text-xs font-bold uppercase tracking-wider text-brand">
                      <Compass className="h-4 w-4 text-gold" /> All Tour Packages
                    </Link>
                    {PACKAGE_CATEGORIES.map((cat) => (
                      <Link key={cat} href={`/packages?category=${encodeURIComponent(cat)}`} className="block rounded-xl px-3 py-2 text-[13px] font-medium text-slate-700 transition hover:bg-gold-soft hover:text-brand">
                        {cat}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3 py-2 text-[13px] font-semibold transition ${
                  link.href === '/destinations' && (isActive('/destinations') || isActive('/destination'))
                    ? 'bg-brand text-white'
                    : isActive(link.href)
                      ? 'bg-brand text-white'
                      : 'text-slate-700 hover:bg-brand/5 hover:text-brand'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {waLink && (
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Chat with ${settings.siteName} on WhatsApp`}
                className="hidden h-10 w-10 items-center justify-center rounded-full bg-[#25D366]/12 text-[#168a43] transition hover:bg-[#25D366] hover:text-white sm:inline-flex"
              >
                <WhatsappIcon size={20} />
              </a>
            )}
            <Link href="/booking" className="hidden rounded-full bg-gold px-5 py-2.5 text-[13px] font-bold text-white shadow-gold transition hover:brightness-105 sm:inline-flex">
              Book Your Tour
            </Link>
            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-drawer"
              aria-label="Open navigation menu"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-emerald-900/15 bg-white text-brand xl:hidden"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 xl:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation menu" id="mobile-drawer">
          <div className="absolute inset-0 bg-emerald-950/60 backdrop-blur-sm" onClick={closeDrawer} />
          <div className="absolute right-0 top-0 flex h-full w-[88vw] max-w-sm flex-col overflow-y-auto bg-[#FCFBF8] shadow-2xl">
            <div className="flex items-center justify-between border-b border-emerald-900/10 bg-white px-5 py-4">
              <div className="flex items-center gap-2.5">
                <BrandMark className="h-9 w-9" logoUrl={settings.logoUrl} siteName={settings.siteName} />
                <span className="text-xs font-extrabold leading-tight text-brand">
                  {settings.siteName}
                </span>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeDrawer}
                aria-label="Close navigation menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand/5 text-brand hover:bg-brand hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-1 px-4 py-4">
              <DrawerLink href="/" icon={<Mountain className="h-4 w-4" />} label="Home" active={pathname === '/'} onClick={() => setMobileOpen(false)} />
              <DrawerLink href="/destinations" icon={<Globe2 className="h-4 w-4" />} label="Destinations (16 Places)" active={isActive('/destinations') || isActive('/destination')} onClick={() => setMobileOpen(false)} />
              <DrawerLink href="/packages" icon={<Compass className="h-4 w-4" />} label="Tour Packages" active={pkgActive} onClick={() => setMobileOpen(false)} />
              <div className="grid grid-cols-1 gap-1 pl-4 pb-2">
                {PACKAGE_CATEGORIES.map((cat) => (
                  <Link
                    key={cat}
                    href={`/packages?category=${encodeURIComponent(cat)}`}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-gold-soft hover:text-brand"
                  >
                    {cat}
                  </Link>
                ))}
              </div>
              <DrawerLink href="/hotels" icon={<Building2 className="h-4 w-4" />} label="Hotels & Houseboats" active={isActive('/hotels')} onClick={() => setMobileOpen(false)} />
              <DrawerLink href="/transportation" icon={<Mountain className="h-4 w-4" />} label="Transportation" active={isActive('/transportation')} onClick={() => setMobileOpen(false)} />
              <DrawerLink href="/legends-of-kashmir" icon={<Sparkles className="h-4 w-4" />} label="Legends of Kashmir" active={isActive('/legends-of-kashmir')} onClick={() => setMobileOpen(false)} />
              <DrawerLink href="/blog" icon={<Newspaper className="h-4 w-4" />} label="Travel Stories & Tips" active={isActive('/blog')} onClick={() => setMobileOpen(false)} />
              <DrawerLink href="/about" icon={<Info className="h-4 w-4" />} label="About Us" active={isActive('/about')} onClick={() => setMobileOpen(false)} />
              <DrawerLink href="/contact" icon={<Phone className="h-4 w-4" />} label="Contact Us" active={isActive('/contact')} onClick={() => setMobileOpen(false)} />
            </div>

            <div className="space-y-3 border-t border-emerald-900/10 bg-white p-5">
              <Link href="/booking" onClick={() => setMobileOpen(false)} className="btn-gold w-full">
                Book Your Kashmir Tour
              </Link>
              {waLink && (
                <a href={waLink} target="_blank" rel="noopener noreferrer" className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-bold text-white">
                  <WhatsappIcon size={18} /> Chat on WhatsApp
                </a>
              )}
              {settings.contactPhone && (
                <a href={buildPhoneTelHref(settings.contactPhone)} className="block text-center text-sm font-semibold text-brand">
                  Call {settings.contactPhone}
                </a>
              )}
              {settings.contactEmail && (
                <a href={`mailto:${settings.contactEmail}`} className="flex w-full items-center justify-center gap-2 rounded-full border border-emerald-900/15 px-4 py-2.5 text-xs font-bold text-brand transition hover:bg-brand/5">
                  <Mail className="h-4 w-4 shrink-0" />
                  <span className="break-all">{settings.contactEmail}</span>
                </a>
              )}
              {(safeWebUrl(settings.socialYoutube) || safeWebUrl(settings.socialInstagram)) && (
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                  {safeWebUrl(settings.socialYoutube) && (
                    <a href={settings.socialYoutube} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-red-600/10 px-4 py-2 text-xs font-bold text-red-700 transition hover:bg-red-600 hover:text-white">
                      <YoutubeIcon size={15} /> YouTube
                    </a>
                  )}
                  {safeWebUrl(settings.socialInstagram) && (
                    <a href={settings.socialInstagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-pink-600/10 px-4 py-2 text-xs font-bold text-pink-700 transition hover:bg-pink-600 hover:text-white">
                      <InstagramIcon size={15} /> Instagram
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function DrawerLink({ href, label, icon, active, onClick }: { href: string; label: string; icon: React.ReactNode; active: boolean; onClick: () => void }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition ${
        active ? 'bg-brand text-white' : 'text-slate-800 hover:bg-brand/5'
      }`}
    >
      <span className={active ? 'text-gold' : 'text-gold'}>{icon}</span>
      {label}
    </Link>
  );
}
