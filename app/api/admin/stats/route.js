import { isAdmin } from '@/lib/auth';
import { q } from '@/lib/db';
import { json } from '@/lib/util';
export const dynamic = 'force-dynamic';
export async function GET() {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  const [o] = await q("SELECT COUNT(*) orders, COALESCE(SUM(total),0) revenue FROM orders WHERE status NOT IN ('pending_payment','payment_failed','cancelled')");
  const [n] = await q("SELECT COUNT(*) c FROM orders WHERE status='new'");
  const [p] = await q('SELECT COUNT(*) c FROM products');
  const [c] = await q('SELECT COUNT(*) c FROM categories');
  const [u] = await q('SELECT COUNT(*) c FROM users');
  return json({ orders: o.orders, revenue: o.revenue, newOrders: n.c, products: p.c, categories: c.c, customers: u.c });
}
