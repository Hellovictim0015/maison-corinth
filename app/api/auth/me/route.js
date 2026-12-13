import { q } from '@/lib/db';
import { currentUserId } from '@/lib/auth';
import { json, body, str } from '@/lib/util';
export const dynamic = 'force-dynamic';

const shape = (u) => ({ phone: u.phone, name: u.name, address: u.address, pincode: u.pincode, city: u.city });

export async function GET() {
  const id = currentUserId();
  if (!id) return json({ user: null });
  const [u] = await q('SELECT * FROM users WHERE id=?', [id]);
  return json({ user: u ? shape(u) : null });
}

export async function PUT(req) {
  const id = currentUserId();
  if (!id) return json({ error: 'Please log in.' }, 401);
  const b = await body(req);
  await q('UPDATE users SET name=?, address=?, pincode=?, city=? WHERE id=?', [str(b.name, 120), str(b.address, 400), str(b.pincode, 10), str(b.city, 80), id]);
  return json({ ok: true });
}
