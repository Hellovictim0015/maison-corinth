import { isAdmin } from '@/lib/auth';
import { q } from '@/lib/db';
import { json, body, str } from '@/lib/util';
export const dynamic = 'force-dynamic';
const OK = ['new', 'processing', 'shipped', 'delivered', 'cancelled'];

export async function PUT(req, { params }) {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  const b = await body(req);
  const [o] = await q('SELECT status FROM orders WHERE id=?', [params.id]);
  if (!o) return json({ error: 'Not found.' }, 404);
  let status = o.status;
  if (OK.includes(b.status)) {
    if (['pending_payment', 'payment_failed'].includes(o.status) && b.status !== 'cancelled') return json({ error: 'This order is not paid yet.' }, 400);
    status = b.status;
  }
  await q('UPDATE orders SET status=?, tracking=?, note=? WHERE id=?', [status, str(b.tracking, 200), str(b.note, 2000), params.id]);
  return json({ ok: true });
}
