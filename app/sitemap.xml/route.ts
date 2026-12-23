import { getEnabledPackages, getEnabledDestinations, getEnabledBlogPosts } from '@/lib/queries';

export const dynamic = 'force-dynamic';

function escapeXml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export async function GET() {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || process.env.RENDER_EXTERNAL_URL || 'https://frknfrq1234.github.io/talib-s-tour-and-travels').replace(/\/+$/, '');
  const staticPaths = [
    '/', '/destinations', '/packages', '/transportation', '/hotels', '/legends-of-kashmir',
    '/about', '/contact', '/booking', '/blog', '/privacy-policy', '/terms-and-conditions'
  ];

  const urls: { loc: string; priority: string }[] = [
    ...staticPaths.map((p) => ({ loc: `${baseUrl}${p}`, priority: p === '/' ? '1.0' : '0.85' }))
  ];
  for (const p of getEnabledPackages()) urls.push({ loc: `${baseUrl}/package/${encodeURIComponent(p.slug)}`, priority: '0.8' });
  for (const d of getEnabledDestinations()) urls.push({ loc: `${baseUrl}/destination/${encodeURIComponent(d.slug)}`, priority: '0.8' });
  for (const b of getEnabledBlogPosts()) urls.push({ loc: `${baseUrl}/blog/${encodeURIComponent(b.slug)}`, priority: '0.7' });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${escapeXml(u.loc)}</loc><priority>${u.priority}</priority></url>`)
    .join('\n')}\n</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=60, must-revalidate' }
  });
}
