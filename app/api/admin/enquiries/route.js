import { isAdmin } from '@/lib/auth';
import { q } from '@/lib/db';
import { json } from '@/lib/util';
export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  const rows = await q('SELECT id, name, phone, service, message, status, note, created_at AS createdAt FROM enquiries ORDER BY created_at DESC LIMIT 500');
  return json(rows);
}
