'use client';

import type { ReactNode } from 'react';
import { Mail } from 'lucide-react';
import { FacebookIcon, InstagramIcon, YoutubeIcon } from '@/components/social-icons';
import { safeWebUrl } from '@/lib/site-utils';
import { useSiteSettings } from './settings-provider';

type QuickIconSize = 'sm' | 'md' | 'lg' | 'floating';

const SIZE_MAP: Record<QuickIconSize, { box: string; icon: number }> = {
  sm: { box: 'h-10 w-10', icon: 19 },
  md: { box: 'h-11 w-11', icon: 20 },
  lg: { box: 'h-12 w-12', icon: 22 },
  floating: { box: 'h-11 w-11 sm:h-12 sm:w-12', icon: 22 }
};

/** Round brand icons for Email, Facebook, Instagram and YouTube (like the WhatsApp icon). */
export function QuickContactIcons({
  size = 'md',
  showEmail = true,
  vertical = false,
  className = ''
}: {
  size?: QuickIconSize;
  showEmail?: boolean;
  vertical?: boolean;
  className?: string;
}) {
  const { settings } = useSiteSettings();
  const sz = SIZE_MAP[size] || SIZE_MAP.md;

  const fb = safeWebUrl(settings.socialFacebook);
  const ig = safeWebUrl(settings.socialInstagram);
  const yt = safeWebUrl(settings.socialYoutube);
  const email = (settings.contactEmail || '').trim();

  const items: { key: string; label: string; href: string; external: boolean; cls: string; node: ReactNode }[] = [];
  if (fb) {
    items.push({ key: 'facebook', label: 'Facebook', href: fb, external: true, cls: 'bg-[#1877F2] text-white', node: <FacebookIcon size={sz.icon} strokeWidth={2.3} /> });
  }
  if (ig) {
    items.push({ key: 'instagram', label: 'Instagram', href: ig, external: true, cls: 'bg-[#E1306C] text-white', node: <InstagramIcon size={sz.icon} /> });
  }
  if (yt) {
    items.push({ key: 'youtube', label: 'YouTube', href: yt, external: true, cls: 'bg-[#FF0000] text-white', node: <YoutubeIcon size={sz.icon} /> });
  }
  if (showEmail && email) {
    items.push({ key: 'email', label: 'Email Us', href: `mailto:${email}`, external: false, cls: 'bg-gold text-brand', node: <Mail size={sz.icon} /> });
  }
  if (!items.length) return null;

  return (
    <div data-quick-contact-icons={size} data-orientation={vertical ? 'vertical' : 'horizontal'} className={`${vertical ? 'flex flex-col items-center' : 'flex flex-wrap items-center'} gap-2.5 ${className}`.trim()}>
      {items.map((it) => (
        <a
          key={it.key}
          href={it.href}
          target={it.external ? '_blank' : undefined}
          rel={it.external ? 'noopener noreferrer' : undefined}
          aria-label={it.label}
          title={it.label}
          data-social-icon={it.key}
          className={`inline-flex ${sz.box} shrink-0 items-center justify-center rounded-full shadow-lg transition duration-200 hover:-translate-y-0.5 hover:scale-110 hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-gold ${it.cls}`}
        >
          {it.node}
        </a>
      ))}
    </div>
  );
}
