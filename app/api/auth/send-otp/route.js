import crypto from 'crypto';
import { q } from '@/lib/db';
import { hit, clientIp, otpHash } from '@/lib/auth';
import { getSettings } from '@/lib/settings';
import { sendWhatsappOtp } from '@/lib/messaging';
import { json, body } from '@/lib/util';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  const { phone } = await body(req);
  if (!/^[6-9]\d{9}$/.test(String(phone || ''))) return json({ error: 'Enter a valid 10-digit mobile number.' }, 400);
  if (!hit('otp-ip:' + clientIp(req), 20, 3_600_000) || !hit('otp-ph:' + phone, 5, 3_600_000)) return json({ error: 'Too many OTP requests. Try again later.' }, 429);
  const [prev] = await q('SELECT last_sent FROM otps WHERE phone=?', [phone]);
  if (prev && Date.now() - prev.last_sent < 30_000) return json({ error: 'Please wait 30 seconds before asking for another OTP.' }, 429);

  const code = String(crypto.randomInt(100000, 1000000));
  const s = await getSettings();
  let devOtp;
  try {
    const r = await sendWhatsappOtp(s, phone, code);
    if (!r.configured) {
      if (process.env.NODE_ENV !== 'production' || s.otpDebug === '1') {
        console.log(`[otp] WhatsApp is not configured. OTP for ${phone}: ${code}`);
        devOtp = code;
      } else return json({ error: 'WhatsApp login is not set up yet. Please use guest checkout.' }, 503);
    }
  } catch (e) {
    return json({ error: e.message }, 502);
  }
  await q(
    'INSERT INTO otps (phone,code_hash,expires_at,attempts,last_sent) VALUES (?,?,?,0,?) ON DUPLICATE KEY UPDATE code_hash=VALUES(code_hash), expires_at=VALUES(expires_at), attempts=0, last_sent=VALUES(last_sent)',
    [phone, otpHash(phone, code), Date.now() + 5 * 60_000, Date.now()],
  );
  return json({ ok: true, ...(devOtp ? { devOtp } : {}) });
}
