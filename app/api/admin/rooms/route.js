import { isAdmin, logAction } from '@/lib/auth';
import { q } from '@/lib/db';
import { listRooms, cleanRoom } from '@/lib/rooms';
import { json, body, uid } from '@/lib/util';
export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  return json(await listRooms());
}

export async function POST(req) {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  const { value: v, error } = cleanRoom(await body(req));
  if (error) return json({ error }, 400);
  const id = uid();
  await q('INSERT INTO room_sets (id,name,price,points,image,bg,scene,active,sort_order) VALUES (?,?,?,?,?,?,?,?,?)', [
    id, v.name, v.price, JSON.stringify(v.points), v.image, v.bg, '', v.active, v.sort,
  ]);
  await logAction(req, 'room.create', v.name);
  return json({ ok: true, id });
}
