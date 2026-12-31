import { isAdmin } from '@/lib/auth';
import { q } from '@/lib/db';
import { json, orderNo } from '@/lib/util';
export const dynamic = 'force-dynamic';

// one customer per mobile number: logged-in accounts and guest buyers together
export async function GET() {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  const users = await q('SELECT phone, name, city, created_at FROM users');
  const orders = await q('SELECT seq, name, phone, city, total, status, created_at FROM orders ORDER BY created_at DESC LIMIT 5000');
  const map = new Map();
  const get = (phone) => {
    if (!map.has(phone)) map.set(phone, { phone, name: '', city: '', account: false, paidOrders: 0, spent: 0, lastAt: null, orders: [] });
    return map.get(phone);
  };
  for (const o of orders) {
    const c = get(o.phone);
    c.name ||= o.name;
    c.city ||= o.city;
    c.lastAt ||= o.created_at;
    if (!['pending_payment', 'payment_failed', 'cancelled'].includes(o.status)) { c.paidOrders += 1; c.spent += o.total; }
    c.orders.push({ no: orderNo(o.seq), total: o.total, status: o.status, createdAt: o.created_at });
  }
  for (const u of users) {
    const c = get(u.phone);
    c.account = true;
    c.name = u.name || c.name;
    c.city = u.city || c.city;
    c.lastAt ||= u.created_at;
  }
  return json([...map.values()].sort((a, b) => new Date(b.lastAt) - new Date(a.lastAt)));
}
