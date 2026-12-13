import fs from 'fs/promises';
import path from 'path';
import { UPLOAD_DIR, mimeOf } from '@/lib/files';
export const dynamic = 'force-dynamic';

export async function GET(_req, { params }) {
  const name = params.name;
  if (!/^[a-f0-9-]{36}\.(png|jpg|jpeg|webp|gif|avif)$/.test(name)) return new Response('Not found', { status: 404 });
  try {
    const buf = await fs.readFile(path.join(UPLOAD_DIR, name));
    return new Response(buf, {
      headers: { 'Content-Type': mimeOf(name), 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
