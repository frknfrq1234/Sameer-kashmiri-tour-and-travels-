import { NextResponse } from 'next/server';
import { getEnabledBlogPosts } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ ok: true, posts: getEnabledBlogPosts() }, { headers: { 'Cache-Control': 'no-store' } });
}
