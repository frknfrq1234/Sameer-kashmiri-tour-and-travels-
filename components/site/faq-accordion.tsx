'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { Faq } from '@/lib/queries';

export function FaqAccordion({ faqs, limit }: { faqs: Faq[]; limit?: number }) {
  const shown = limit ? faqs.slice(0, limit) : faqs;
  const [openId, setOpenId] = useState<number | null>(shown[0]?.id ?? null);

  if (!shown.length) return null;

  return (
    <div className="space-y-3">
      {shown.map((f) => {
        const open = openId === f.id;
        return (
          <div key={f.id} className={`rounded-2xl border bg-white transition ${open ? 'border-gold/50 shadow-card' : 'border-emerald-900/10 hover:border-brand/25'}`}>
            <h3>
              <button
                type="button"
                onClick={() => setOpenId(open ? null : f.id)}
                aria-expanded={open}
                aria-controls={`faq-panel-${f.id}`}
                id={`faq-btn-${f.id}`}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
              >
                <span className="text-sm font-bold text-slate-800 sm:text-base">{f.question}</span>
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${open ? 'rotate-180 bg-brand text-white' : 'bg-brand/5 text-brand'}`}>
                  <ChevronDown className="h-4 w-4" />
                </span>
              </button>
            </h3>
            <div id={`faq-panel-${f.id}`} role="region" aria-labelledby={`faq-btn-${f.id}`} hidden={!open} className="px-5 pb-5 text-sm leading-relaxed text-slate-600 sm:px-6 sm:text-[15px]">
              {f.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
