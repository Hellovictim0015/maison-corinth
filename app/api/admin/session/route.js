import { isAdmin } from '@/lib/auth';
import { json } from '@/lib/util';
export const dynamic = 'force-dynamic';
export async function GET() {
  return isAdmin() ? json({ admin: true }) : json({ admin: false }, 401);
}
