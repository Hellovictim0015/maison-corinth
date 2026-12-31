import { hit, clientIp } from '@/lib/auth';
import { q } from '@/lib/db';
import { json, body, str, uid } from '@/lib/util';
export const dynamic = 'force-dynamic';

// public: the enquiry form on the Help page
export async function POST(req) {
  if (!hit('enq:' + clientIp(req), 5, 10 * 60_000) || !hit('enq:all', 200, 60 * 60_000)) {
    return json({ error: 'Too many messages. Please try again later.' }, 429);
  }
  const b = await body(req);
  if (b.website) return json({ ok: true }); // hidden field that only bots fill in
  const name = str(b.name, 120);
  const phone = String(b.phone || '').replace(/\D/g, '').slice(-10);
  if (!name) return json({ error: 'Enter your name.' }, 400);
  if (phone.length !== 10) return json({ error: 'Enter a 10 digit mobile number.' }, 400);
  await q('INSERT INTO enquiries (id, name, phone, service, message) VALUES (?,?,?,?,?)', [
    uid(), name, phone, str(b.service, 80), str(b.message, 1000),
  ]);
  return json({ ok: true });
}
