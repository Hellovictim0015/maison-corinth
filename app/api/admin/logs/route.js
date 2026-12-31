import { isAdmin } from '@/lib/auth';
import { q } from '@/lib/db';
import { json } from '@/lib/util';
export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  return json(await q('SELECT id, action, target, ip, created_at AS createdAt FROM admin_logs ORDER BY id DESC LIMIT 300'));
}
