import crypto from 'crypto';

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export const uid = () => crypto.randomUUID();

export const slugify = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'item';

export const IMG_RE = /^[a-f0-9-]{36}\.(png|jpg|jpeg|webp|gif|avif)$/;
export const HEX_RE = /^#[0-9a-fA-F]{6}$/;
export const STYLES = ['', 'acanthus', 'palmette', 'ribbon', 'arch', 'urn'];

export const str = (v, max = 200) => String(v ?? '').trim().slice(0, max);
export const int = (v, d = 0) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? n : d;
};

export function orderNo(seq) {
  return 'MC-' + (1000 + Number(seq));
}

export async function body(req) {
  try {
    return await req.json();
  } catch {
    return {};
  }
}
