import fs from 'fs/promises';
import path from 'path';
export const dynamic = 'force-dynamic';

const FILES = { 'app.js': 'application/javascript; charset=utf-8', 'store.css': 'text/css; charset=utf-8', 'logo.webp': 'image/webp', 'wall.webp': 'image/webp' };

// The storefront script and stylesheet live in /storefront (not /public).
export async function GET(_req, { params }) {
  const type = FILES[params.file];
  if (!type) return new Response('Not found', { status: 404 });
  const buf = await fs.readFile(path.join(process.cwd(), 'storefront', params.file));
  return new Response(buf, { headers: { 'Content-Type': type, 'Cache-Control': process.env.NODE_ENV === 'production' ? 'public, max-age=300' : 'no-store' } });
}
