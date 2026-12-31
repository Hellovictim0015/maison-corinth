import { isAdmin, verify } from '@/lib/auth';
import { connect } from '@/lib/google';
import { SITE_URL } from '@/lib/site';
import { json } from '@/lib/util';
export const dynamic = 'force-dynamic';

export async function GET(req) {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  const p = new URL(req.url).searchParams;
  if (!verify(p.get('state'))?.google || !p.get('code')) return json({ error: p.get('error') || 'Google sign-in was not completed.' }, 400);
  try {
    await connect(p.get('code'));
  } catch (e) {
    return json({ error: e.message }, 400);
  }
  return Response.redirect(SITE_URL + '/admin', 302);
}
