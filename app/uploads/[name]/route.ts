import fs from 'node:fs';
import path from 'node:path';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, ctx: { params: Promise<{ name: string }> }) {
  const { name } = await ctx.params;
  if (!/^[a-f0-9]{32}\.webp$/.test(name)) {
    return new Response('Not found', { status: 404 });
  }
  const uploadDir = path.resolve(process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads'));
  const fullPath = path.join(uploadDir, name);
  if (path.dirname(fullPath) !== uploadDir || !fs.existsSync(fullPath)) {
    return new Response('Not found', { status: 404 });
  }
  try {
    const bytes = fs.readFileSync(fullPath);
    return new Response(new Uint8Array(bytes), {
      status: 200,
      headers: {
        'Content-Type': 'image/webp',
        'Content-Length': String(bytes.length),
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff'
      }
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
