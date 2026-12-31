import { isAdmin, sign } from '@/lib/auth';
import { authUrl } from '@/lib/google';
import { json } from '@/lib/util';
export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  try {
    return Response.redirect(await authUrl(sign({ google: 1 }, 600)), 302);
  } catch (e) {
    return json({ error: e.message }, 400);
  }
}
