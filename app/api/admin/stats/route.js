import { isAdmin } from '@/lib/auth';
import { q } from '@/lib/db';
import { json } from '@/lib/util';
export const dynamic = 'force-dynamic';

const PAID = "status NOT IN ('pending_payment','payment_failed','cancelled')";
const IST = 330 * 60 * 1000; // days are counted in Indian time

export async function GET() {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  const [o] = await q(`SELECT COUNT(*) orders, COALESCE(SUM(total),0) revenue FROM orders WHERE ${PAID}`);
  const [n] = await q("SELECT COUNT(*) c FROM orders WHERE status='new'");
  const [p] = await q('SELECT COUNT(*) c FROM products');
  const [c] = await q('SELECT COUNT(*) c FROM categories');
  const [u] = await q('SELECT COUNT(*) c FROM users');
  const [e] = await q("SELECT COUNT(*) c FROM enquiries WHERE status='new'");
  const byDay = await q(
    `SELECT DATE_FORMAT(DATE_ADD(created_at, INTERVAL 330 MINUTE), '%Y-%m-%d') d, COUNT(*) orders, SUM(total) revenue
     FROM orders WHERE ${PAID} AND created_at >= (NOW() - INTERVAL 31 DAY) GROUP BY d`,
  );
  const daily = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(Date.now() + IST - (29 - i) * 86400000).toISOString().slice(0, 10);
    const row = byDay.find((r) => r.d === d);
    return { date: d, orders: Number(row?.orders || 0), revenue: Number(row?.revenue || 0) };
  });
  const statuses = await q('SELECT status, COUNT(*) n FROM orders GROUP BY status');
  const recent = await q(`SELECT items FROM orders WHERE ${PAID} AND created_at >= (NOW() - INTERVAL 90 DAY) ORDER BY created_at DESC LIMIT 2000`);
  const sold = new Map();
  for (const r of recent) for (const i of r.items || []) {
    const x = sold.get(i.name) || { name: i.name, qty: 0, revenue: 0 };
    x.qty += Number(i.qty) || 0;
    x.revenue += (Number(i.price) || 0) * (Number(i.qty) || 0);
    sold.set(i.name, x);
  }
  const top = [...sold.values()].sort((a, b) => b.qty - a.qty).slice(0, 5);
  return json({
    orders: o.orders, revenue: Number(o.revenue), newOrders: n.c, products: p.c, categories: c.c,
    customers: u.c, newEnquiries: e.c, daily, statuses, top,
  });
}
