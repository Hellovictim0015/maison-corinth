import { q } from '@/lib/db';
import { currentUserId } from '@/lib/auth';
import { json, orderNo } from '@/lib/util';
export const dynamic = 'force-dynamic';

export async function GET() {
  const id = currentUserId();
  if (!id) return json({ error: 'Please log in.' }, 401);
  const rows = await q("SELECT * FROM orders WHERE user_id=? AND status NOT IN ('pending_payment','payment_failed') ORDER BY created_at DESC LIMIT 50", [id]);
  return json(rows.map((r) => ({ no: orderNo(r.seq), items: r.items || [], total: r.total, status: r.status, tracking: r.tracking, createdAt: r.created_at })));
}
