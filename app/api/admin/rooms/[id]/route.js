import { isAdmin, logAction } from '@/lib/auth';
import { q } from '@/lib/db';
import { cleanRoom } from '@/lib/rooms';
import { pruneUnused } from '@/lib/catalog';
import { json, body } from '@/lib/util';
export const dynamic = 'force-dynamic';

export async function PUT(req, { params }) {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  const { value: v, error } = cleanRoom(await body(req));
  if (error) return json({ error }, 400);
  const [old] = await q('SELECT image FROM room_sets WHERE id=?', [params.id]);
  if (!old) return json({ error: 'Not found.' }, 404);
  await q('UPDATE room_sets SET name=?, price=?, points=?, image=?, bg=?, active=?, sort_order=? WHERE id=?', [
    v.name, v.price, JSON.stringify(v.points), v.image, v.bg, v.active, v.sort, params.id,
  ]);
  await logAction(req, 'room.update', v.name);
  if (old.image && old.image !== v.image) await pruneUnused([old.image]);
  return json({ ok: true });
}

export async function DELETE(req, { params }) {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  const [old] = await q('SELECT image, name FROM room_sets WHERE id=?', [params.id]);
  await q('DELETE FROM room_sets WHERE id=?', [params.id]);
  if (old?.image) await pruneUnused([old.image]);
  if (old) await logAction(req, 'room.delete', old.name);
  return json({ ok: true });
}
