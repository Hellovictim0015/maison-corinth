import crypto from 'crypto';
import { cookies } from 'next/headers';
import { q } from './db';

export const ADMIN_COOKIE = 'mc_admin';
export const USER_COOKIE = 'mc_user';

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) throw new Error('SESSION_SECRET is missing or too short. Set it in .env');
  return s;
}

const mac = (body) => crypto.createHmac('sha256', secret()).update(body).digest('base64url');

export function sign(data, ttlSec) {
  const body = Buffer.from(JSON.stringify({ d: data, e: Date.now() + ttlSec * 1000 })).toString('base64url');
  return body + '.' + mac(body);
}

export function verify(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  const a = Buffer.from(sig || '');
  const b = Buffer.from(mac(body));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, 'base64url').toString());
    return p.e > Date.now() ? p.d : null;
  } catch {
    return null;
  }
}

export function setCookie(name, value, maxAge) {
  cookies().set(name, value, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && process.env.COOKIE_SECURE !== 'false',
    path: '/',
    maxAge,
  });
}
export const clearCookie = (name) => cookies().set(name, '', { path: '/', maxAge: 0 });

export const isAdmin = () => verify(cookies().get(ADMIN_COOKIE)?.value)?.role === 'admin';

// Activity log. A failed write must never break the action being logged.
export async function logAction(req, action, target = '') {
  try {
    await q('INSERT INTO admin_logs (action, target, ip) VALUES (?,?,?)', [
      action, String(target || '').slice(0, 220), clientIp(req).slice(0, 64),
    ]);
  } catch (e) {
    console.error('activity log failed', e.message);
  }
}
export const currentUserId = () => verify(cookies().get(USER_COOKIE)?.value)?.uid || null;

export function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

// tiny in-memory rate limiter
export function hit(key, max, windowMs) {
  const m = (globalThis.__mcHits ||= new Map());
  const now = Date.now();
  const arr = (m.get(key) || []).filter((t) => now - t < windowMs);
  if (arr.length >= max) {
    m.set(key, arr);
    return false;
  }
  arr.push(now);
  m.set(key, arr);
  if (m.size > 5000) for (const [k, v] of m) if (!v.length || now - v[v.length - 1] > windowMs) m.delete(k);
  return true;
}

export const clientIp = (req) => (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';

export const otpHash = (phone, code) => crypto.createHash('sha256').update(`${code}:${phone}:${process.env.SESSION_SECRET}`).digest('hex');
