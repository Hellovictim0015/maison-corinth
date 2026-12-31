import { ADMIN_COOKIE, sign, setCookie, safeEqual, hit, clientIp, logAction } from '@/lib/auth';
import { json, body } from '@/lib/util';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  if (!hit('login:' + clientIp(req), 8, 60_000)) return json({ error: 'Too many attempts. Wait a minute.' }, 429);
  const real = process.env.ADMIN_PASSWORD;
  if (!real) return json({ error: 'ADMIN_PASSWORD is not set in .env' }, 500);
  const { password } = await body(req);
  if (!password || !safeEqual(password, real)) {
    await logAction(req, 'login.failed');
    return json({ error: 'Wrong password.' }, 401);
  }
  setCookie(ADMIN_COOKIE, sign({ role: 'admin' }, 60 * 60 * 12), 60 * 60 * 12);
  await logAction(req, 'login');
  return json({ ok: true });
}
