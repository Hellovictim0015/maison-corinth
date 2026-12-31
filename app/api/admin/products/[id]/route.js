import { isAdmin, logAction } from '@/lib/auth';
import { q } from '@/lib/db';
import { cleanProduct, uniqueSlug, pruneUnused, filesOfProduct } from '@/lib/catalog';
import { json, body } from '@/lib/util';
export const dynamic = 'force-dynamic';

export async function PUT(req, { params }) {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  const { value: v, error } = cleanProduct(await body(req));
  if (error) return json({ error }, 400);
  const [old] = await q('SELECT images, colors FROM products WHERE id=?', [params.id]);
  if (!old) return json({ error: 'Not found.' }, 404);
  await q(
    `UPDATE products SET name=?, short_name=?, slug=?, category_id=?, price=?, sizes=?, mrp=?, tag=?, short_desc=?, description=?, specs=?, images=?, colors=?, bg=?, bg2=?, style=?, featured=?, active=? WHERE id=?`,
    [v.name, v.short, await uniqueSlug('products', v.name, params.id), v.categoryId, v.price, JSON.stringify(v.sizes), v.mrp, v.tag, v.shortDescription, v.description, JSON.stringify(v.specs), JSON.stringify(v.images), JSON.stringify(v.colors), v.bg, v.bg2, v.style, v.featured, v.active, params.id],
  );
  await logAction(req, 'product.update', v.name);
  const keep = new Set([...v.images, ...v.colors.map((c) => c.image)]);
  await pruneUnused(filesOfProduct(old).filter((f) => !keep.has(f)));
  return json({ ok: true });
}

export async function DELETE(req, { params }) {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  const [old] = await q('SELECT name, images, colors FROM products WHERE id=?', [params.id]);
  await q('DELETE FROM products WHERE id=?', [params.id]);
  if (old) await pruneUnused(filesOfProduct(old));
  if (old) await logAction(req, 'product.delete', old.name);
  return json({ ok: true });
}
