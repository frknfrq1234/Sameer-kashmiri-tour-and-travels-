'use client';

import React from 'react';
import { useSiteSettings } from './settings-provider';

function hexToRgbTriplet(hex: string, fallback: string): string {
  const clean = String(hex || '').trim().replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return fallback;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
}

export function BrandVarsScope({ fallback, children }: { fallback: React.CSSProperties; children: React.ReactNode }) {
  const { settings } = useSiteSettings();
  return (
    <div
      className="flex min-h-screen flex-col bg-ivory"
      style={{
        ...fallback,
        '--brand-primary': settings.brandPrimary || '#0E3B2E',
        '--brand-primary-rgb': hexToRgbTriplet(settings.brandPrimary, '14 59 46'),
        '--brand-gold': settings.brandGold || '#C99A3B',
        '--brand-gold-rgb': hexToRgbTriplet(settings.brandGold, '201 154 59'),
        '--brand-mountain': settings.brandMountain || '#2D5D7C',
        '--brand-mountain-rgb': hexToRgbTriplet(settings.brandMountain, '45 93 124'),
        '--brand-ivory': settings.brandIvory || '#F7F5EF',
        '--brand-ivory-rgb': hexToRgbTriplet(settings.brandIvory, '247 245 239')
      } as React.CSSProperties}
    >
      {children}
    </div>
  );
}
