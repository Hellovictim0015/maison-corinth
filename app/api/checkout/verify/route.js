import crypto from 'crypto';
import { q } from '@/lib/db';
import { getSettings } from '@/lib/settings';
import { json, body, str, orderNo } from '@/lib/util';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  const b = await body(req);
  const [o] = await q('SELECT * FROM orders WHERE id=?', [str(b.orderId, 36)]);
  if (!o || !o.rzp_order_id || o.rzp_order_id !== b.razorpay_order_id) return json({ error: 'Order not found.' }, 404);
  const s = await getSettings();
  const expect = crypto.createHmac('sha256', s.razorpayKeySecret).update(`${o.rzp_order_id}|${b.razorpay_payment_id}`).digest('hex');
  const got = String(b.razorpay_signature || '');
  const ok = got.length === expect.length && crypto.timingSafeEqual(Buffer.from(got), Buffer.from(expect));
  if (!ok) {
    await q("UPDATE orders SET status='payment_failed' WHERE id=? AND status='pending_payment'", [o.id]);
    return json({ error: 'Payment could not be verified. If money was deducted, contact us with your order number.' }, 400);
  }
  await q("UPDATE orders SET status='new', rzp_payment_id=?, paid_at=NOW() WHERE id=? AND status IN ('pending_payment','payment_failed')", [str(b.razorpay_payment_id, 64), o.id]);
  return json({ ok: true, orderNo: orderNo(o.seq), total: o.total });
}
