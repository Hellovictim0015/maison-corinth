import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';

// All uploaded images go to <project root>/uploads (not /public).
export const UPLOAD_DIR = process.env.UPLOAD_DIR ? path.resolve(process.env.UPLOAD_DIR) : path.join(process.cwd(), 'uploads');

const TYPES = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif' };
export const mimeOf = (name) => TYPES[name.split('.').pop().toLowerCase()] || 'application/octet-stream';

function sniff(b) {
  if (b.length > 12) {
    if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'png';
    if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
    if (b.slice(0, 4).toString() === 'GIF8') return 'gif';
    if (b.slice(0, 4).toString() === 'RIFF' && b.slice(8, 12).toString() === 'WEBP') return 'webp';
    if (b.slice(4, 8).toString() === 'ftyp' && /avif|avis/.test(b.slice(8, 12).toString())) return 'avif';
  }
  return null;
}

export async function saveUpload(file) {
  if (!file || typeof file.arrayBuffer !== 'function') throw new Error('No file received.');
  if (file.size > 8 * 1024 * 1024) throw new Error('Image is larger than 8 MB.');
  const buf = Buffer.from(await file.arrayBuffer());
  const ext = sniff(buf);
  if (!ext) throw new Error('Only PNG, JPG, WEBP, GIF or AVIF images are allowed.');
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const name = crypto.randomUUID() + '.' + ext;
  await fs.writeFile(path.join(UPLOAD_DIR, name), buf);
  return name;
}

export async function removeUploads(names) {
  for (const n of names) {
    if (!/^[a-f0-9-]{36}\.\w+$/.test(n)) continue;
    await fs.unlink(path.join(UPLOAD_DIR, n)).catch(() => {});
  }
}
