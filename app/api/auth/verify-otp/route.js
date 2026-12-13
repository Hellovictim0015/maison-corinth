import crypto from 'crypto';
import { q } from '@/lib/db';
import { USER_COOKIE, sign, setCookie, otpHash } from '@/lib/auth';
import { json, body, uid } from '@/lib/util';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  const { phone, code } = await body(req);
  if (!/^[6-9]\d{9}$/.test(String(phone || '')) || !/^\d{6}$/.test(String(code || ''))) return json({ error: 'Enter the 6-digit OTP.' }, 400);
  const [o] = await q('SELECT * FROM otps WHERE phone=?', [phone]);
  if (!o || o.expires_at < Date.now()) return json({ error: 'This OTP has expired. Ask for a new one.' }, 400);
  if (o.attempts >= 5) return json({ error: 'Too many wrong attempts. Ask for a new OTP.' }, 429);
  const a = Buffer.from(otpHash(phone, code)),
    b = Buffer.from(o.code_hash);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    await q('UPDATE otps SET attempts=attempts+1 WHERE phone=?', [phone]);
    return json({ error: 'That OTP is not correct.' }, 400);
  }
  await q('DELETE FROM otps WHERE phone=?', [phone]);
  let [u] = await q('SELECT * FROM users WHERE phone=?', [phone]);
  if (!u) {
    const id = uid();
    await q('INSERT INTO users (id,phone) VALUES (?,?)', [id, phone]);
    [u] = await q('SELECT * FROM users WHERE id=?', [id]);
  }
  setCookie(USER_COOKIE, sign({ uid: u.id }, 60 * 60 * 24 * 30), 60 * 60 * 24 * 30);
  return json({ ok: true, user: { phone: u.phone, name: u.name, address: u.address, pincode: u.pincode, city: u.city } });
}
