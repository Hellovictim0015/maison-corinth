import { isAdmin, logAction } from '@/lib/auth';
import { q } from '@/lib/db';
import { uniqueSlug, pruneUnused } from '@/lib/catalog';
import { json, body, str, int, IMG_RE } from '@/lib/util';
export const dynamic = 'force-dynamic';

export async function PUT(req, { params }) {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  const b = await body(req);
  const name = str(b.name, 120);
  if (!name) return json({ error: 'Category name is required.' }, 400);
  const [old] = await q('SELECT image FROM categories WHERE id=?', [params.id]);
  if (!old) return json({ error: 'Not found.' }, 404);
  const image = IMG_RE.test(b.image || '') ? b.image : '';
  await q('UPDATE categories SET name=?, slug=?, image=?, sort_order=? WHERE id=?', [name, await uniqueSlug('categories', name, params.id), image, int(b.sort, 0), params.id]);
  await logAction(req, 'category.update', name);
  if (old.image && old.image !== image) await pruneUnused([old.image]);
  return json({ ok: true });
}

export async function DELETE(req, { params }) {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  const [old] = await q('SELECT image, name FROM categories WHERE id=?', [params.id]);
  await q('UPDATE products SET category_id=NULL WHERE category_id=?', [params.id]);
  await q('DELETE FROM categories WHERE id=?', [params.id]);
  if (old?.image) await pruneUnused([old.image]);
  if (old) await logAction(req, 'category.delete', old.name);
  return json({ ok: true });
}
