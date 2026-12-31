// The private link a team member gets: only their own leads.
import { hit, clientIp } from '@/lib/auth';
import { memberByToken, leadData, updateLead } from '@/lib/crm';
import { json, body } from '@/lib/util';
export const dynamic = 'force-dynamic';

const guard = async (req, token) => (hit('team:' + clientIp(req), 120, 60_000) ? memberByToken(token) : null);

export async function GET(req, { params }) {
  const m = await guard(req, params.token);
  if (!m) return json({ error: 'This link is not active.' }, 404);
  return json({ name: m.name, leads: await leadData(m.id) });
}
export async function POST(req, { params }) {
  const m = await guard(req, params.token);
  if (!m) return json({ error: 'This link is not active.' }, 404);
  const b = await body(req);
  try { await updateLead(b.id, b, m.name, m.id); } catch (e) { return json({ error: e.message }, 400); }
  return json({ ok: true });
}
