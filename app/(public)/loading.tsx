import { Snowflake } from 'lucide-react';

export default function PublicLoading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 bg-ivory py-24 text-center">
      <div className="flex h-16 w-16 animate-spin items-center justify-center rounded-full border-2 border-gold/30 border-t-brand text-brand">
        <Snowflake className="h-6 w-6 animate-none" />
      </div>
      <p className="font-serif text-2xl font-semibold text-brand">Preparing your Kashmir view…</p>
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Sameer Kashmiri Tour &amp; Travels</p>
    </div>
  );
}
