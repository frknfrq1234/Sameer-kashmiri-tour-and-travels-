import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center bg-ivory px-6 py-20 text-center">
      <p className="text-xs font-bold uppercase tracking-[0.35em] text-gold">404 · Trail Not Found</p>
      <h1 className="mt-4 font-serif text-4xl font-bold text-brand sm:text-6xl">This Path Leads Off the Map</h1>
      <p className="mt-4 max-w-lg text-slate-600">
        The page you are looking for may have moved, or the package or destination you sought is no longer active. Let’s bring you back to Kashmir’s beauty.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className="btn-primary">Return Home</Link>
        <Link href="/packages" className="btn-outline">Explore Packages</Link>
        <Link href="/destinations" className="btn-outline">Browse Destinations</Link>
      </div>
    </div>
  );
}
