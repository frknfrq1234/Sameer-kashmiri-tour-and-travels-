import { NextResponse } from 'next/server';
import {
  getEnabledPackages,
  getEnabledDestinations,
  getEnabledVehicles,
  getEnabledHotels,
  getEnabledTestimonials,
  getEnabledFaqs,
  getEnabledPersonalities
} from '@/lib/queries';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      packages: getEnabledPackages(),
      destinations: getEnabledDestinations(),
      vehicles: getEnabledVehicles(),
      hotels: getEnabledHotels(),
      testimonials: getEnabledTestimonials(),
      faqs: getEnabledFaqs(),
      personalities: getEnabledPersonalities()
    },
    { headers: { 'Cache-Control': 'no-store, max-age=0' } }
  );
}
