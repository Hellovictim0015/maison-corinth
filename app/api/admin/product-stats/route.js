import { adminRoute } from '@/lib/kit';
import { q } from '@/lib/db';
export const dynamic = 'force-dynamic';

// ?days=1|7|30 limits the period; 0 means everything
export const { GET } = adminRoute(async (params) => {
  const days = Math.max(0, Math.min(365, parseInt(params.get('days'), 10) || 0));
  const since = days ? `AND s.day > CURDATE() - INTERVAL ${days} DAY` : '';
  const rows = await q(`SELECT p.id, p.name, COALESCE(SUM(s.views),0) AS views, COALESCE(SUM(s.carts),0) AS carts
    FROM products p LEFT JOIN product_stats s ON s.product_id=p.id ${since} GROUP BY p.id, p.name`);
  return { rows: rows.map((r) => ({ id: r.id, name: r.name, views: Number(r.views), carts: Number(r.carts) })) };
}, {});
