import { hit, clientIp, isAdmin } from '@/lib/auth';
import { q } from '@/lib/db';
import { json, body, str } from '@/lib/util';
export const dynamic = 'force-dynamic';

// public: the shop reports "product opened" and "added to cart"
export async function POST(req) {
  const b = await body(req);
  const column = b.type === 'view' ? 'views' : b.type === 'cart' ? 'carts' : '';
  // the shop owner's own visits are not counted
  if (!column || isAdmin() || !hit('trk:' + clientIp(req), 120, 60_000)) return json({ ok: true });
  // selecting from products ignores ids that do not exist
  await q(`INSERT INTO product_stats (product_id, day, ${column}) SELECT id, CURDATE(), 1 FROM products WHERE id=? ON DUPLICATE KEY UPDATE ${column}=${column}+1`, [str(b.id, 64)]);
  return json({ ok: true });
}
