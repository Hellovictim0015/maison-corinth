import { isAdmin, logAction } from '@/lib/auth';
import { q } from '@/lib/db';
import { listCategories, uniqueSlug } from '@/lib/catalog';
import { json, body, uid, str, int, IMG_RE } from '@/lib/util';
export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  const cats = await listCategories();
  const counts = await q('SELECT category_id id, COUNT(*) n FROM products GROUP BY category_id');
  return json(cats.map((c) => ({ ...c, products: counts.find((x) => x.id === c.id)?.n || 0 })));
}

export async function POST(req) {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  const b = await body(req);
  const name = str(b.name, 120);
  if (!name) return json({ error: 'Category name is required.' }, 400);
  const id = uid();
  const image = IMG_RE.test(b.image || '') ? b.image : '';
  await q('INSERT INTO categories (id,name,slug,image,sort_order) VALUES (?,?,?,?,?)', [id, name, await uniqueSlug('categories', name), image, int(b.sort, 0)]);
  await logAction(req, 'category.create', name);
  return json({ ok: true, id });
}
