import crypto from 'crypto';
import { q } from '@/lib/db';
import { getSettings } from '@/lib/settings';
export const dynamic = 'force-dynamic';

// Razorpay Dashboard → Webhooks → https://YOUR-DOMAIN/api/razorpay/webhook  (events: payment.captured, order.paid)
export async function POST(req) {
  const raw = await req.text();
  const s = await getSettings();
  if (!s.razorpayWebhookSecret) return new Response('Webhook secret not set', { status: 503 });
  const expect = crypto.createHmac('sha256', s.razorpayWebhookSecret).update(raw).digest('hex');
  const got = req.headers.get('x-razorpay-signature') || '';
  if (got.length !== expect.length || !crypto.timingSafeEqual(Buffer.from(got), Buffer.from(expect))) return new Response('Bad signature', { status: 400 });
  try {
    const ev = JSON.parse(raw);
    const pay = ev?.payload?.payment?.entity;
    if ((ev.event === 'payment.captured' || ev.event === 'order.paid') && pay?.order_id) {
      await q("UPDATE orders SET status='new', rzp_payment_id=?, paid_at=NOW() WHERE rzp_order_id=? AND status IN ('pending_payment','payment_failed')", [pay.id || '', pay.order_id]);
    }
  } catch {}
  return new Response('ok');
}
