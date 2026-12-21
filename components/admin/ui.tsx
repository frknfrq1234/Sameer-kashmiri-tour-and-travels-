'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { X, CheckCircle2, AlertTriangle, Info, Loader2 } from 'lucide-react';

// ─── Toast System ──────────────────────────────────────────────────────────────
interface ToastItem { id: number; text: string; kind: 'success' | 'error' | 'info' }
interface ToastContextValue { notify: (text: string, kind?: 'success' | 'error' | 'info') => void }

const ToastContext = createContext<ToastContextValue>({ notify: () => {} });
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const idRef = useRef(0);

  const notify = useCallback((text: string, kind: 'success' | 'error' | 'info' = 'success') => {
    const id = ++idRef.current;
    setItems((prev) => [...prev.slice(-3), { id, text, kind }]);
    setTimeout(() => setItems((prev) => prev.filter((i) => i.id !== id)), 5200);
  }, []);

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed bottom-5 right-4 z-[200] flex w-full max-w-sm flex-col gap-2.5 sm:right-6">
        {items.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-2xl px-4 py-3.5 text-sm font-semibold text-white shadow-2xl ${
              t.kind === 'success' ? 'bg-[#0E3B2E] border border-emerald-500/30' : t.kind === 'error' ? 'bg-red-700' : 'bg-slate-800'
            }`}
          >
            {t.kind === 'success' ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C99A3B]" /> : t.kind === 'error' ? <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> : <Info className="mt-0.5 h-4 w-4 shrink-0" />}
            <p className="flex-1 leading-snug">{t.text}</p>
            <button type="button" onClick={() => setItems((prev) => prev.filter((i) => i.id !== t.id))} aria-label="Dismiss notification" className="rounded p-0.5 text-white/70 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// ─── Accessible Modal ─────────────────────────────────────────────────────────
export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  wide = false,
  maxWidth
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  wide?: boolean;
  maxWidth?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = setTimeout(() => {
      const first = ref.current?.querySelector<HTMLElement>('input:not([type="hidden"]), select, textarea, button');
      first?.focus();
    }, 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[150] flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        style={maxWidth ? { maxWidth } : undefined}
        className={`flex max-h-[94vh] w-full flex-col overflow-hidden rounded-t-3xl bg-[#FAFBFA] shadow-2xl sm:rounded-3xl ${wide ? 'max-w-5xl' : 'max-w-2xl'}`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-6 py-5">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#0E3B2E]">{title}</h2>
            {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 sm:p-7">{children}</div>
      </div>
    </div>
  );
}

export function ConfirmModal({
  open,
  onCancel,
  onConfirm,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Delete Permanently',
  busy = false,
  extra
}: {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  title?: string;
  message: string;
  confirmLabel?: string;
  busy?: boolean;
  extra?: ReactNode;
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title} maxWidth="max-w-md">
      <div className="flex items-start gap-3 rounded-2xl bg-red-50 p-4 text-sm text-red-800 ring-1 ring-red-200">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
        <p>{message}</p>
      </div>
      {extra}
      <div className="mt-6 flex flex-wrap justify-end gap-2.5">
        <button type="button" onClick={onCancel} className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200">Cancel</button>
        <button type="button" disabled={busy} onClick={onConfirm} className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60">
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}{confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

// ─── Small building blocks ────────────────────────────────────────────────────
export function Toggle({
  checked,
  onChange,
  label,
  disabled = false,
  small = false
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
  small?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex shrink-0 items-center rounded-full transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
        small ? 'h-5 w-9' : 'h-6 w-11'
      } ${checked ? 'bg-emerald-600' : 'bg-slate-300'} ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
    >
      <span
        className={`inline-block transform rounded-full bg-white shadow transition ${small ? 'h-4 w-4' : 'h-5 w-5'} ${
          checked ? (small ? 'translate-x-4' : 'translate-x-5') : 'translate-x-0.5'
        }`}
      />
    </button>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    New: 'bg-blue-100 text-blue-800 ring-blue-200',
    Pending: 'bg-amber-100 text-amber-800 ring-amber-200',
    Confirmed: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
    Completed: 'bg-slate-200 text-slate-800 ring-slate-300',
    Cancelled: 'bg-red-100 text-red-800 ring-red-200'
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${map[status] || 'bg-slate-100 text-slate-700 ring-slate-200'}`}>
      {status}
    </span>
  );
}

export function Spinner({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-sm font-medium text-slate-500">
      <Loader2 className="h-5 w-5 animate-spin text-[#0E3B2E]" /> {label}
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
  className = ''
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <span className="field-label">{label}</span>
      {children}
      {hint && <p className="mt-1 text-[11px] leading-snug text-slate-500">{hint}</p>}
    </div>
  );
}
