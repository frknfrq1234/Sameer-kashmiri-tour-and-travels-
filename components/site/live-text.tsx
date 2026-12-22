'use client';

import { replaceBrandInText } from '@/lib/site-utils';
import { MarkdownLite } from '@/components/markdown-lite';
import { useSiteSettings } from './settings-provider';
import { usePublicLiveData } from './use-pages-live';

export function LiveSettingField({ field, fallback = '' }: { field: 'tagline' | 'transportIntro' | 'hotelsIntro'; fallback?: string }) {
  const { settings } = useSiteSettings();
  const raw = String(settings[field] || fallback || '');
  return <>{replaceBrandInText(raw, settings.siteName)}</>;
}

export function LivePolicyHeroSubtitle() {
  const { settings } = useSiteSettings();
  return <>{`How ${settings.siteName || ''} collects, uses and safeguards your information.`}</>;
}

export function LivePolicyMetaLine({ kind }: { kind: 'privacy' | 'terms' }) {
  const { settings } = useSiteSettings();
  const name = settings.siteName || '';
  if (kind === 'privacy') return <>{`Published by ${name} · ${settings.tagline || ''}`}</>;
  return <>{`${name} · These terms work together with your personalised quotation and booking voucher.`}</>;
}

export function LivePolicyMarkdown({ kind, initialText }: { kind: 'privacy' | 'terms'; initialText: string }) {
  const live = usePublicLiveData();
  const { settings } = useSiteSettings();
  const fromLive = live && live.settings ? (kind === 'privacy' ? live.settings.privacyPolicy : live.settings.termsContent) : '';
  const text = String(fromLive || initialText || '');
  return <MarkdownLite text={replaceBrandInText(text, settings.siteName)} />;
}
