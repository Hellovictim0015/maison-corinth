import { isAdmin } from '@/lib/auth';
import { saveUpload } from '@/lib/files';
import { json } from '@/lib/util';
export const dynamic = 'force-dynamic';
export async function POST(req) {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  try {
    const fd = await req.formData();
    const files = fd.getAll('file');
    const names = [];
    for (const f of files) names.push(await saveUpload(f));
    return json({ files: names });
  } catch (e) {
    return json({ error: e.message || 'Upload failed.' }, 400);
  }
}
