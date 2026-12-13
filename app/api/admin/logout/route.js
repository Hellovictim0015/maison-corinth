import { ADMIN_COOKIE, clearCookie } from '@/lib/auth';
import { json } from '@/lib/util';
export const dynamic = 'force-dynamic';
export async function POST() {
  clearCookie(ADMIN_COOKIE);
  return json({ ok: true });
}
