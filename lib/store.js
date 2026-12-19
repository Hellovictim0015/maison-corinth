import fs from 'fs/promises';
import path from 'path';
import { cookies } from 'next/headers';
import { q } from './db';
import { listCategories, listProducts } from './catalog';
import { listRooms } from './rooms';
import { getSettings, publicSettings } from './settings';
import { USER_COOKIE, verify } from './auth';

export async function getStoreData() {
  const [categories, products, rooms, settings] = await Promise.all([listCategories(), listProducts({ onlyActive: true }), listRooms({ onlyActive: true }), getSettings()]);
  let user = null;
  const uid = verify(cookies().get(USER_COOKIE)?.value)?.uid;
  if (uid) {
    const [u] = await q('SELECT * FROM users WHERE id=?', [uid]);
    if (u) user = { phone: u.phone, name: u.name, address: u.address, pincode: u.pincode, city: u.city };
  }
  const safe = JSON.parse(JSON.stringify({ categories, products, rooms, settings: publicSettings(settings), user }));
  return safe;
}

let bodyCache;
export async function storeBodyHtml() {
  if (!bodyCache || process.env.NODE_ENV !== 'production') bodyCache = await fs.readFile(path.join(process.cwd(), 'storefront', 'body.html'), 'utf8');
  return bodyCache;
}
