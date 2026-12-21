'use client';

import { useCallback, useEffect, useState } from 'react';
import { MessageCircle, Save, Loader2, ExternalLink, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { apiJson } from '../api';
import { Field, Spinner, Toggle, useToast } from '../ui';

const KEYS = [
  'contact_phone', 'contact_email', 'business_address', 'business_hours', 'maps_embed_url', 'maps_link',
  'whatsapp_enabled', 'whatsapp_country_code', 'whatsapp_number', 'whatsapp_default_message',
  'social_facebook', 'social_instagram', 'social_youtube', 'social_twitter', 'social_linkedin', 'social_pinterest'
];

export function ContactSettingsTab() {
  const { notify } = useToast();
  const [vals, setVals] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await apiJson<{ values: Record<string, string> }>('/api/admin/settings');
      const next: Record<string, string> = {};
      for (const k of KEYS) next[k] = d.values[k] || '';
      setVals(next);
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Could not load contact settings.', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => { void load(); }, [load]);

  const waEnabled = vals.whatsapp_enabled === 'true' || vals.whatsapp_enabled === '1';

  async function save(override?: Record<string, string>) {
    const data = { ...vals, ...(override || {}) };
    // Client-side sanity checks
    for (const sKey of ['social_facebook', 'social_instagram', 'social_youtube', 'social_twitter', 'social_linkedin', 'social_pinterest']) {
      const v = (data[sKey] || '').trim();
      if (v && !/^https?:\/\//i.test(v)) {
        notify(`Social link ${sKey.replace('social_', '').toUpperCase()} must start with https:// (or be left empty to hide it).`, 'error');
        return;
      }
    }
    setSaving(true);
    try {
      const res = await apiJson<{ message?: string }>('/api/admin/settings', 'PUT', { settings: data });
      setVals(data);
      notify(waEnabled === ((data.whatsapp_enabled === 'true')) ? (res.message || 'Saved! Live on website immediately.') : (res.message || 'Saved!'), 'success');
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function toggleWhatsapp(on: boolean) {
    const prev = vals.whatsapp_enabled;
    setVals({ ...vals, whatsapp_enabled: on ? 'true' : 'false' });
    setSaving(true);
    try {
      await apiJson('/api/admin/settings', 'PUT', { settings: { whatsapp_enabled: on ? 'true' : 'false' } });
      notify(
        on
          ? 'WhatsApp is ENABLED — WhatsApp buttons and links now appear across the public site.'
          : 'WhatsApp is DISABLED — all WhatsApp buttons, links and icons are now hidden on the public site.',
        'success'
      );
    } catch (e) {
      setVals((v) => ({ ...v, whatsapp_enabled: prev }));
      notify(e instanceof Error ? e.message : 'Could not update WhatsApp setting.', 'error');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Spinner label="Loading contact & WhatsApp settings…" />;

  return (
    <div className="max-w-5xl">
      <h1 className="font-serif text-3xl font-bold text-[#0E3B2E] sm:text-4xl">Contact, WhatsApp, Map &amp; Social Links</h1>
      <p className="mt-1 text-sm text-slate-600">Single source of truth for every phone number, email, address, WhatsApp button and social icon on the public site.</p>

      {/* WhatsApp Master Switch */}
      <div className={`mt-7 rounded-3xl p-6 shadow-sm ring-1 sm:p-8 ${waEnabled ? 'bg-emerald-50/80 ring-emerald-200' : 'bg-slate-100 ring-slate-300'}`}>
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className={`flex h-14 w-14 items-center justify-center rounded-2xl text-white ${waEnabled ? 'bg-[#25D366]' : 'bg-slate-400'}`}>
              <MessageCircle className="h-7 w-7" />
            </div>
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#0E3B2E]">Master WhatsApp Switch</h2>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold">
                {waEnabled
                  ? <><CheckCircle2 className="h-4 w-4 text-emerald-600" /> WhatsApp is <span className="text-emerald-700">ENABLED</span> on customer pages</>
                  : <><AlertTriangle className="h-4 w-4 text-slate-500" /> WhatsApp is <span className="text-slate-700">DISABLED</span> — all WA buttons &amp; icons hidden</>}
              </p>
              <p className="mt-1 text-xs text-slate-600">Turning this off instantly removes the floating button, header/footer links, card buttons and footer bar icons — no page rebuild needed.</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-sm">
            <span className="text-xs font-bold text-slate-700">{waEnabled ? 'ON' : 'OFF'}</span>
            <Toggle checked={waEnabled} onChange={(v) => void toggleWhatsapp(v)} label="Master WhatsApp switch" />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-300/40 pt-6 sm:grid-cols-12">
          <div className="sm:col-span-3">
            <Field label="Country Code (digits only)" hint="Example: 91 for India (without + sign)">
              <input value={vals.whatsapp_country_code || ''} onChange={(e) => setVals({ ...vals, whatsapp_country_code: e.target.value.replace(/\D/g, '') })} className="field-input font-mono" placeholder="91" />
            </Field>
          </div>
          <div className="sm:col-span-4">
            <Field label="WhatsApp Mobile Number (digits only)" hint="Do not include country code here">
              <input value={vals.whatsapp_number || ''} onChange={(e) => setVals({ ...vals, whatsapp_number: e.target.value.replace(/\D/g, '') })} className="field-input font-mono" placeholder="9999900000" />
            </Field>
          </div>
          <div className="sm:col-span-5">
            <Field label="Default Greeting Message">
              <input value={vals.whatsapp_default_message || ''} onChange={(e) => setVals({ ...vals, whatsapp_default_message: e.target.value })} className="field-input" />
            </Field>
          </div>
        </div>
      </div>

      {/* Contact Details */}
      <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
        <h2 className="font-serif text-2xl font-bold text-[#0E3B2E]">Business Contact Information</h2>
        <p className="text-xs text-slate-500">Note: sample phone, email and address values in fresh installs are placeholders — replace them with your real contact details.</p>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Phone Number (displayed publicly)" hint="Include country code, e.g. +91 99000 00000">
            <input value={vals.contact_phone || ''} onChange={(e) => setVals({ ...vals, contact_phone: e.target.value })} className="field-input" />
          </Field>
          <Field label="Business Email Address">
            <input type="email" value={vals.contact_email || ''} onChange={(e) => setVals({ ...vals, contact_email: e.target.value })} className="field-input" />
          </Field>
          <Field label="Business Hours"><input value={vals.business_hours || ''} onChange={(e) => setVals({ ...vals, business_hours: e.target.value })} className="field-input" placeholder="Mon – Sun: 9:00 AM – 9:00 PM IST" /></Field>
          <Field label="Business Address" className="sm:col-span-2"><input value={vals.business_address || ''} onChange={(e) => setVals({ ...vals, business_address: e.target.value })} className="field-input" /></Field>
          <Field label="Google Maps Directions Link (mapsLink)" hint="Full https://maps.app.goo.gl/... or https://www.google.com/maps/... link.">
            <div className="flex gap-2">
              <input value={vals.maps_link || ''} onChange={(e) => setVals({ ...vals, maps_link: e.target.value })} className="field-input font-mono text-xs" />
              {vals.maps_link && <a href={vals.maps_link} target="_blank" rel="noopener noreferrer" className="flex items-center rounded-xl bg-slate-100 px-3 text-slate-600" aria-label="Open maps link"><ExternalLink className="h-4 w-4" /></a>}
            </div>
          </Field>
          <Field label="Google Maps Embed URL (mapsEmbedUrl)" hint="Must start with https://www.google.com/maps (from Google Maps → Share → Embed a map → copy the src= link). Leave blank to hide map box.">
            <textarea value={vals.maps_embed_url || ''} onChange={(e) => setVals({ ...vals, maps_embed_url: e.target.value })} rows={2} className="field-input font-mono text-xs" />
          </Field>
        </div>
      </div>

      {/* Social Media */}
      <div className="mt-6 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
        <h2 className="font-serif text-2xl font-bold text-[#0E3B2E]">Social Media Links</h2>
        <p className="text-xs text-slate-500">Enter full URLs starting with https://. Leave a field blank to hide that platform’s icon from the footer and contact page.</p>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[
            ['social_facebook', 'Facebook Page URL'],
            ['social_instagram', 'Instagram Profile URL'],
            ['social_youtube', 'YouTube Channel URL'],
            ['social_twitter', 'Twitter / X Profile URL'],
            ['social_linkedin', 'LinkedIn Page URL'],
            ['social_pinterest', 'Pinterest Profile URL']
          ].map(([k, label]) => (
            <Field key={k} label={label}>
              <input value={vals[k] || ''} onChange={(e) => setVals({ ...vals, [k]: e.target.value })} className="field-input font-mono text-xs" placeholder="https://" />
            </Field>
          ))}
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button type="button" disabled={saving} onClick={() => void save()} className="inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] px-7 py-3 text-sm font-bold text-white hover:bg-[#0a2c22] disabled:opacity-60">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4 text-[#C99A3B]" />} Save Contact, WhatsApp &amp; Social Settings
        </button>
      </div>
    </div>
  );
}
