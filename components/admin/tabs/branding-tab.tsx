'use client';

import { useCallback, useEffect, useState } from 'react';
import { Palette, Save, Loader2, RotateCcw } from 'lucide-react';
import { apiJson } from '../api';
import { Field, Spinner, useToast } from '../ui';
import { MediaField } from '../media-picker';

const DEFAULT_COLORS = {
  brand_primary: '#0E3B2E',
  brand_gold: '#C99A3B',
  brand_mountain: '#2D5D7C',
  brand_ivory: '#F7F5EF'
};

export function BrandingTab({ tagline, canWrite }: { tagline: string; canWrite: boolean }) {
  const { notify } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [vals, setVals] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await apiJson<{ values: Record<string, string> }>('/api/admin/settings');
      const filtered: Record<string, string> = {};
      for (const k of ['logo_url', 'favicon_url', 'tagline', 'brand_primary', 'brand_gold', 'brand_mountain', 'brand_ivory']) filtered[k] = d.values[k] || (DEFAULT_COLORS as Record<string, string>)[k] || '';
      setVals(filtered);
      setSaved(filtered);
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Could not load branding.', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => { void load(); }, [load]);

  async function save() {
    for (const k of ['brand_primary', 'brand_gold', 'brand_mountain', 'brand_ivory']) {
      if (!/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(vals[k] || '')) {
        notify(`Please enter a valid hex code (like ${DEFAULT_COLORS[k as keyof typeof DEFAULT_COLORS]}) for colour setting.`, 'error');
        return;
      }
    }
    setSaving(true);
    try {
      const res = await apiJson<{ message?: string }>('/api/admin/settings', 'PUT', { settings: vals });
      setSaved({ ...vals });
      notify(res.message || 'Branding updated live!', 'success');
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Spinner label="Loading branding…" />;

  const colorFields = [
    { key: 'brand_primary', label: 'Primary Brand Colour', desc: 'Header, buttons, headings and hero cards' },
    { key: 'brand_gold', label: 'Gold Accent Colour', desc: 'Stars, highlights, badges and secondary buttons' },
    { key: 'brand_mountain', label: 'Mountain Accent Colour', desc: 'Map pins and secondary accents' },
    { key: 'brand_ivory', label: 'Ivory Page Background', desc: 'Soft warm background of customer pages' }
  ];

  return (
    <div className="max-w-4xl">
      <h1 className="font-serif text-3xl font-bold text-[#0E3B2E] sm:text-4xl">Branding, Logo &amp; Colours</h1>
      <p className="mt-1 text-sm text-slate-600">Customise your logo, browser favicon and colour palette across the entire public website. Saved changes apply immediately.</p>

      <div className="mt-7 space-y-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#0E3B2E]">Logo &amp; Favicon</h2>
          <p className="text-xs text-slate-500">Leave Logo URL empty to use the built-in mountain-and-sun monogram badge with “{vals.site_name || 'Sameer Kashmiri Tour & Travels'}”. Website name stays consistent across pages.</p>
          <div className="mt-4 space-y-5">
            <MediaField label="Custom Logo Image URL (leave blank for built-in brand badge)" value={vals.logo_url || ''} onChange={(u) => setVals({ ...vals, logo_url: u })} hint="Supports uploaded PNG/WebP (recommended transparent background) or /images/... path." />
            <Field label="Browser Favicon URL" hint="Small icon shown in browser tabs (e.g. /favicon.svg or a square PNG/WebP under 128×128px).">
              <input value={vals.favicon_url || ''} onChange={(e) => setVals({ ...vals, favicon_url: e.target.value })} className="field-input font-mono text-xs" />
            </Field>
            <Field label="Tagline (used in metadata and footer)">
              <input value={vals.tagline || ''} onChange={(e) => setVals({ ...vals, tagline: e.target.value })} className="field-input" />
            </Field>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-[#0E3B2E]"><Palette className="h-5 w-5 text-gold" /> Theme Colour Palette</h2>
              <p className="text-xs text-slate-500">Click a swatch to choose a colour or type a 6-digit HEX code.</p>
            </div>
            <button type="button" onClick={() => setVals((v) => ({ ...v, ...DEFAULT_COLORS }))} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200">
              <RotateCcw className="h-3.5 w-3.5" /> Reset Default Colours
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {colorFields.map((cf) => (
              <div key={cf.key} className="rounded-2xl border border-slate-200 p-4">
                <p className="text-sm font-bold text-slate-800">{cf.label}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">{cf.desc}</p>
                <div className="mt-3 flex items-center gap-3">
                  <input
                    type="color"
                    aria-label={`Pick ${cf.label}`}
                    value={/^#[0-9a-fA-F]{6}$/.test(vals[cf.key] || '') ? vals[cf.key] : '#000000'}
                    onChange={(e) => setVals({ ...vals, [cf.key]: e.target.value.toUpperCase() })}
                    className="h-11 w-14 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
                  />
                  <input
                    value={vals[cf.key] || ''}
                    onChange={(e) => setVals({ ...vals, [cf.key]: e.target.value })}
                    className="field-input font-mono text-sm"
                    maxLength={7}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 pt-5">
          <span className="text-xs text-slate-500">Can’t see updates in an already-open tab? Refresh it or switch tabs and return.</span>
          {canWrite && (
            <button type="button" disabled={saving} onClick={() => void save()} className="inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] px-6 py-3 text-sm font-bold text-white hover:bg-[#0a2c22] disabled:opacity-60">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4 text-[#C99A3B]" />} Save Branding Live
            </button>
          )}
        </div>
      </div>

      <p className="mt-4 text-[11px] text-slate-400">Brand palette defaults: Kashmir Pine Green (#0E3B2E), Saffron Gold (#C99A3B), Alpine Blue (#2D5D7C), Valley Ivory (#F7F5EF). Current tagline reference: {tagline}</p>
    </div>
  );
}
