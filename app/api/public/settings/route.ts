import { NextResponse } from 'next/server';
import { getPublicSettings } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(getPublicSettings(), {
    headers: { 'Cache-Control': 'no-store, max-age=0' }
  });
}
