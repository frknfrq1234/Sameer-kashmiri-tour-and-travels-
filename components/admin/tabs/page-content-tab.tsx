'use client';

import { useCallback, useEffect, useState } from 'react';
import { Save, Loader2, Plus, Trash2, ArrowUp, ArrowDown, RotateCcw } from 'lucide-react';
import { apiJson } from '../api';
import { Field, Spinner, useToast } from '../ui';
import { MediaField, MediaPickerModal } from '../media-picker';

interface HeroSlide { id: string; image: string; location: string; caption: string }

const SECTIONS = [
  { id: 'hero', label: 'Hero Banners & Slides' },
  { id: 'welcome', label: 'Welcome & Promo Offer' },
  { id: 'stats', label: 'Stats Ribbon' },
  { id: 'cta', label: 'CTA & Footer' },
  { id: 'intros', label: 'Transport & Hotels Intro' },
  { id: 'about', label: 'About Page' },
  { id: 'legal', label: 'Privacy & Terms' }
] as const;

type SecId = (typeof SECTIONS)[number]['id'];

export function PageContentTab() {
  const { notify } = useToast();
  const [values, setValues] = useState<Record<string, string>>({});
  const [loadedSnapshot, setLoadedSnapshot] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [savingSection, setSavingSection] = useState<string>('');
  const [section, setSection] = useState<SecId>('hero');
  const [pickerForSlide, setPickerForSlide] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await apiJson<{ values: Record<string, string> }>('/api/admin/settings');
      setValues(d.values || {});
      setLoadedSnapshot(d.values || {});
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Could not load page content.', 'error');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => { void load(); }, [load]);

  function val(k: string): string { return values[k] ?? ''; }
  function setVal(k: string, v: string) { setValues((prev) => ({ ...prev, [k]: v })); }

  let heroSlides: HeroSlide[] = [];
  try {
    const parsed = JSON.parse(val('hero_slides') || '[]');
    if (Array.isArray(parsed)) heroSlides = parsed;
  } catch {}

  function setSlides(next: HeroSlide[]) {
    setVal('hero_slides', JSON.stringify(next, null, 2));
  }

  async function saveSection(sec: SecId, keys: string[]) {
    const payload: Record<string, string> = {};
    for (const k of keys) payload[k] = val(k);
    setSavingSection(sec);
    try {
      const res = await apiJson<{ message?: string }>('/api/admin/settings', 'PUT', { settings: payload });
      setLoadedSnapshot((prev) => ({ ...prev, ...payload }));
      notify(res.message || 'Saved! Live on customer website right now.', 'success');
    } catch (e) {
      notify(e instanceof Error ? e.message : 'Save failed.', 'error');
    } finally {
      setSavingSection('');
    }
  }

  function renderSaveBar(sec: SecId, keys: string[]) {
    const dirty = keys.some((k) => val(k) !== (loadedSnapshot[k] ?? ''));
    return (
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
        <span className={`text-xs font-semibold ${dirty ? 'text-amber-700' : 'text-slate-500'}`}>
          {dirty ? '● You have unsaved changes in this section.' : 'All changes in this section are saved.'}
        </span>
        <div className="flex items-center gap-2">
          {dirty && (
            <button
              type="button"
              onClick={() => setValues((prev) => { const next = { ...prev }; for (const k of keys) next[k] = loadedSnapshot[k] ?? ''; return next; })}
              className="inline-flex items-center gap-1 rounded-xl bg-white px-3 py-2 text-xs font-bold text-slate-600 ring-1 ring-slate-200"
            ><RotateCcw className="h-3 w-3" /> Undo</button>
          )}
          <button
            type="button"
            onClick={() => void saveSection(sec, keys)}
            disabled={savingSection === sec}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0b2c22] disabled:opacity-60"
          >
            {savingSection === sec ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5 text-[#C99A3B]" />} Save {SECTIONS.find((s) => s.id === sec)?.label}
          </button>
        </div>
      </div>
    );
  }

  if (loading) return <Spinner label="Loading editable page copy…" />;

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-serif text-3xl font-bold text-[#0E3B2E] sm:text-4xl">Page Content &amp; Banners</h1>
        <p className="mt-1 text-sm text-slate-600">Edit homepage copy, hero banner slides, the offer banner, about page text, intros and policies. Saves go live instantly without a rebuild.</p>
      </div>

      <div className="mb-7 flex flex-wrap gap-2">
        {SECTIONS.map((s) => (
          <button key={s.id} type="button" onClick={() => setSection(s.id)} className={`rounded-xl px-4 py-2 text-xs font-bold transition ${section === s.id ? 'bg-[#0E3B2E] text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-emerald-50'}`}>
            {s.label}
          </button>
        ))}
      </div>

      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-7">
        {section === 'hero' && (
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#0E3B2E]">Hero Banner Headlines &amp; Slideshow</h2>
            <p className="mb-6 text-xs text-slate-500">Shown full-screen on the homepage hero slideshow. Keep headlines short so they look bold over the photo.</p>

            <div className="mb-8 grid grid-cols-1 gap-4">
              <Field label="Top Kicker (small tag above main heading)">
                <input value={val('hero_kicker')} onChange={(e) => setVal('hero_kicker', e.target.value)} className="field-input" placeholder="PARADISE ON EARTH · JAMMU & KASHMIR" />
              </Field>
              <Field label="Homepage Main Heading">
                <input value={val('homepage_heading')} onChange={(e) => setVal('homepage_heading', e.target.value)} className="field-input" />
              </Field>
              <Field label="Homepage Subtitle / Description">
                <textarea value={val('homepage_description')} onChange={(e) => setVal('homepage_description', e.target.value)} rows={2} className="field-input" />
              </Field>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold text-[#0E3B2E]">Hero Slides ({heroSlides.length})</h3>
                  <p className="text-xs text-slate-500">Each slide crossfades on the homepage with its own photo, location label and caption.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSlides([...heroSlides, { id: 'slide-' + Date.now(), image: '/images/hero/dal-sunset.webp', location: 'Dal Lake, Srinagar', caption: 'Golden sunsets on crystal waters' }])}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#0E3B2E] px-3.5 py-2 text-xs font-bold text-white"
                ><Plus className="h-3.5 w-3.5" /> Add Slide</button>
              </div>

              <div className="space-y-4">
                {heroSlides.map((s, i) => (
                  <div key={s.id || i} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0E3B2E]">Slide #{i + 1} {s.location ? `· ${s.location}` : ''}</span>
                      <div className="flex items-center gap-1">
                        <button type="button" disabled={i === 0} onClick={() => { const a = [...heroSlides]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; setSlides(a); }} className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30" aria-label="Move slide left"><ArrowUp className="h-4 w-4" /></button>
                        <button type="button" disabled={i === heroSlides.length - 1} onClick={() => { const a = [...heroSlides]; [a[i + 1], a[i]] = [a[i], a[i + 1]]; setSlides(a); }} className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30" aria-label="Move slide right"><ArrowDown className="h-4 w-4" /></button>
                        <button type="button" onClick={() => setSlides(heroSlides.filter((_, idx) => idx !== i))} className="rounded-lg p-1.5 text-red-600 hover:bg-red-50" aria-label="Delete slide"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                    <MediaField label={`Slide #${i + 1} Background Photo`} value={s.image} onChange={(u) => setSlides(heroSlides.map((x, idx) => idx === i ? { ...x, image: u } : x))} defaultCategory="hero" />
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Field label="Location Tag"><input value={s.location} onChange={(e) => setSlides(heroSlides.map((x, idx) => idx === i ? { ...x, location: e.target.value } : x))} className="field-input" /></Field>
                      <Field label="Slide Caption"><input value={s.caption} onChange={(e) => setSlides(heroSlides.map((x, idx) => idx === i ? { ...x, caption: e.target.value } : x))} className="field-input" /></Field>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {renderSaveBar('hero', ['hero_kicker', 'homepage_heading', 'homepage_description', 'hero_slides'])}
          </div>
        )}

        {section === 'welcome' && (
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#0E3B2E]">Welcome Story &amp; Promotional Offer Banner</h2>
            <div className="mt-6 grid grid-cols-1 gap-4">
              <Field label="Welcome Heading (Homepage Intro)"><input value={val('intro_heading')} onChange={(e) => setVal('intro_heading', e.target.value)} className="field-input" /></Field>
              <Field label="Welcome Story Text"><textarea value={val('intro_text')} onChange={(e) => setVal('intro_text', e.target.value)} rows={5} className="field-input" /></Field>
            </div>
            <h3 className="mb-4 mt-8 border-t border-slate-100 pt-6 font-bold text-[#0E3B2E]">Special Offer Banner</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Offer Badge"><input value={val('offer_badge')} onChange={(e) => setVal('offer_badge', e.target.value)} className="field-input" /></Field>
              <Field label="Offer Title"><input value={val('offer_title')} onChange={(e) => setVal('offer_title', e.target.value)} className="field-input" /></Field>
              <Field label="Offer Description" className="sm:col-span-2"><textarea value={val('offer_text')} onChange={(e) => setVal('offer_text', e.target.value)} rows={3} className="field-input" /></Field>
              <Field label="Fine Print / Note" className="sm:col-span-2"><input value={val('offer_note')} onChange={(e) => setVal('offer_note', e.target.value)} className="field-input" /></Field>
            </div>
            <div className="mt-4">
              <MediaField label="Offer Banner Image" value={val('offer_image')} onChange={(u) => setVal('offer_image', u)} defaultCategory="package" />
            </div>
            {renderSaveBar('welcome', ['intro_heading', 'intro_text', 'offer_badge', 'offer_title', 'offer_text', 'offer_note', 'offer_image'])}
          </div>
        )}

        {section === 'stats' && (
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#0E3B2E]">Trust Numbers Strip</h2>
            <p className="mb-6 text-xs text-slate-500">Four large numbers displayed on the homepage trust bar. Use short values like 12,000+ or 4.9★.</p>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Happy Travellers"><input value={val('stats_travellers')} onChange={(e) => setVal('stats_travellers', e.target.value)} className="field-input" /></Field>
              <Field label="Average Rating"><input value={val('stats_rating')} onChange={(e) => setVal('stats_rating', e.target.value)} className="field-input" /></Field>
              <Field label="Years of Experience"><input value={val('stats_experience')} onChange={(e) => setVal('stats_experience', e.target.value)} className="field-input" /></Field>
              <Field label="Customer Support"><input value={val('stats_support')} onChange={(e) => setVal('stats_support', e.target.value)} className="field-input" /></Field>
            </div>
            {renderSaveBar('stats', ['stats_travellers', 'stats_rating', 'stats_experience', 'stats_support'])}
          </div>
        )}

        {section === 'cta' && (
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#0E3B2E]">Bottom Call-to-Action &amp; Footer Text</h2>
            <div className="mt-6 space-y-4">
              <Field label="Call-to-Action Heading"><input value={val('cta_title')} onChange={(e) => setVal('cta_title', e.target.value)} className="field-input" /></Field>
              <Field label="Call-to-Action Text"><textarea value={val('cta_text')} onChange={(e) => setVal('cta_text', e.target.value)} rows={3} className="field-input" /></Field>
              <Field label="Footer About Paragraph"><textarea value={val('footer_about')} onChange={(e) => setVal('footer_about', e.target.value)} rows={4} className="field-input" /></Field>
              <Field label="Footer Small Print / Note"><input value={val('footer_note')} onChange={(e) => setVal('footer_note', e.target.value)} className="field-input" /></Field>
            </div>
            {renderSaveBar('cta', ['cta_title', 'cta_text', 'footer_about', 'footer_note'])}
          </div>
        )}

        {section === 'intros' && (
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#0E3B2E]">Transport &amp; Hotels Page Introductions</h2>
            <div className="mt-6 space-y-5">
              <Field label="Transportation Page Intro (shown on /transportation)" hint="Use blank lines between paragraphs if you want multiple paragraphs.">
                <textarea value={val('transport_intro')} onChange={(e) => setVal('transport_intro', e.target.value)} rows={7} className="field-input" />
              </Field>
              <Field label="Hotels Page Intro (shown on /hotels)">
                <textarea value={val('hotels_intro')} onChange={(e) => setVal('hotels_intro', e.target.value)} rows={7} className="field-input" />
              </Field>
            </div>
            {renderSaveBar('intros', ['transport_intro', 'hotels_intro'])}
          </div>
        )}

        {section === 'about' && (
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#0E3B2E]">About Page Sections</h2>
            <div className="mt-6 space-y-4">
              <Field label="About Intro Paragraphs (separate with empty lines)"><textarea value={val('about_intro')} onChange={(e) => setVal('about_intro', e.target.value)} rows={6} className="field-input" /></Field>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Our Mission"><textarea value={val('about_mission')} onChange={(e) => setVal('about_mission', e.target.value)} rows={4} className="field-input" /></Field>
                <Field label="Our Vision"><textarea value={val('about_vision')} onChange={(e) => setVal('about_vision', e.target.value)} rows={4} className="field-input" /></Field>
              </div>
              <Field label="Why Trust Us — Points (one per line)" hint="Format each line as “Title — Short explanation” so the heading and body display nicely.">
                <textarea value={val('about_trust')} onChange={(e) => setVal('about_trust', e.target.value)} rows={6} className="field-input" />
              </Field>
              <Field label="Commitment to Customer Satisfaction"><textarea value={val('about_commitment')} onChange={(e) => setVal('about_commitment', e.target.value)} rows={4} className="field-input" /></Field>
              <Field label="Local Tourism Expertise"><textarea value={val('about_expertise')} onChange={(e) => setVal('about_expertise', e.target.value)} rows={4} className="field-input" /></Field>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <MediaField label="About Photo 1 (Portrait)" value={val('about_image1')} onChange={(u) => setVal('about_image1', u)} defaultCategory="general" />
                <MediaField label="About Photo 2 (Landscape)" value={val('about_image2')} onChange={(u) => setVal('about_image2', u)} defaultCategory="general" />
              </div>
            </div>
            {renderSaveBar('about', ['about_intro', 'about_mission', 'about_vision', 'about_trust', 'about_commitment', 'about_expertise', 'about_image1', 'about_image2'])}
          </div>
        )}

        {section === 'legal' && (
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#0E3B2E]">Privacy Policy &amp; Terms</h2>
            <p className="mb-5 text-xs text-slate-500">Supports headings starting with <code className="font-mono">## </code> and bullet points starting with <code className="font-mono">- </code>.</p>
            <div className="space-y-5">
              <Field label="Privacy Policy (shown at /privacy-policy)">
                <textarea value={val('privacy_policy')} onChange={(e) => setVal('privacy_policy', e.target.value)} rows={18} className="field-input font-mono text-xs leading-relaxed" />
              </Field>
              <Field label="Terms &amp; Conditions (shown at /terms-and-conditions)">
                <textarea value={val('terms_content')} onChange={(e) => setVal('terms_content', e.target.value)} rows={18} className="field-input font-mono text-xs leading-relaxed" />
              </Field>
            </div>
            {renderSaveBar('legal', ['privacy_policy', 'terms_content'])}
          </div>
        )}
      </div>

      <MediaPickerModal
        open={pickerForSlide !== null}
        onClose={() => setPickerForSlide(null)}
        onSelect={(url) => {
          if (pickerForSlide !== null) {
            setSlides(heroSlides.map((x, idx) => idx === pickerForSlide ? { ...x, image: url } : x));
          }
          setPickerForSlide(null);
        }}
      />
    </div>
  );
}
