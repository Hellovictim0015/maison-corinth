import { isAdmin, logAction } from '@/lib/auth';
import { q } from '@/lib/db';
import { json, body, str } from '@/lib/util';
export const dynamic = 'force-dynamic';
const OK = ['new', 'contacted', 'closed'];

export async function PUT(req, { params }) {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  const b = await body(req);
  const [e] = await q('SELECT name, status FROM enquiries WHERE id=?', [params.id]);
  if (!e) return json({ error: 'Not found.' }, 404);
  const status = OK.includes(b.status) ? b.status : e.status;
  await q('UPDATE enquiries SET status=?, note=? WHERE id=?', [status, str(b.note, 1000), params.id]);
  await logAction(req, 'enquiry.update', e.name + ' → ' + status);
  return json({ ok: true });
}

export async function DELETE(req, { params }) {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  const [e] = await q('SELECT name FROM enquiries WHERE id=?', [params.id]);
  await q('DELETE FROM enquiries WHERE id=?', [params.id]);
  if (e) await logAction(req, 'enquiry.delete', e.name);
  return json({ ok: true });
}
