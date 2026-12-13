import { isAdmin } from '@/lib/auth';
import { q } from '@/lib/db';
import { json, orderNo } from '@/lib/util';
export const dynamic = 'force-dynamic';

export const mapOrder = (r) => ({
  id: r.id,
  no: orderNo(r.seq),
  name: r.name,
  phone: r.phone,
  address: r.address,
  pincode: r.pincode,
  city: r.city,
  items: r.items || [],
  subtotal: r.subtotal,
  shipping: r.shipping,
  total: r.total,
  status: r.status,
  paymentId: r.rzp_payment_id,
  razorpayOrderId: r.rzp_order_id,
  tracking: r.tracking,
  note: r.note || '',
  loggedIn: !!r.user_id,
  createdAt: r.created_at,
  paidAt: r.paid_at,
});

export async function GET(req) {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  const status = new URL(req.url).searchParams.get('status') || '';
  const rows = status
    ? await q('SELECT * FROM orders WHERE status=? ORDER BY created_at DESC LIMIT 500', [status])
    : await q('SELECT * FROM orders ORDER BY created_at DESC LIMIT 500');
  return json(rows.map(mapOrder));
}
