import { isAdmin } from '@/lib/auth';
import { getSettings, saveSettings, SECRET_KEYS, DEFAULTS } from '@/lib/settings';
import { json, body, str } from '@/lib/util';
export const dynamic = 'force-dynamic';
const MASK = '••••••••';

export async function GET() {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  const s = await getSettings();
  const out = { ...s };
  for (const k of SECRET_KEYS) out[k] = s[k] ? MASK : '';
  return json(out);
}

export async function PUT(req) {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  const b = await body(req);
  const patch = {};
  for (const k of Object.keys(DEFAULTS)) {
    if (!(k in b)) continue;
    let v = typeof b[k] === 'string' ? b[k] : String(b[k] ?? '');
    if (SECRET_KEYS.includes(k) && (v === MASK || v === '')) continue; // blank keeps the saved secret
    if (k === 'roomSets') {
      try {
        const o = JSON.parse(v);
        v = JSON.stringify(Object.fromEntries(Object.entries(o).map(([n, p]) => [str(n, 80), Math.max(0, parseInt(p, 10) || 0)])));
      } catch {
        return json({ error: 'Room set prices are not valid.' }, 400);
      }
    } else if (k === 'whatsapp' || k === 'phone') {
      v = k === 'whatsapp' ? v.replace(/[^\d]/g, '').slice(0, 15) : str(v, 30);
    } else v = str(v, 600);
    patch[k] = v;
  }
  await saveSettings(patch);
  return json({ ok: true });
}
