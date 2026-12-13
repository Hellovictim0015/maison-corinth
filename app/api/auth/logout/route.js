import { USER_COOKIE, clearCookie } from '@/lib/auth';
import { json } from '@/lib/util';
export const dynamic = 'force-dynamic';
export async function POST() {
  clearCookie(USER_COOKIE);
  return json({ ok: true });
}
