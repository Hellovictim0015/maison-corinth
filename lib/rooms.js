import { q } from './db';
import { str, int, IMG_RE, HEX_RE } from './util';

const arr = (v) => (Array.isArray(v) ? v : []);

export const mapRoom = (r) => ({
  id: r.id,
  name: r.name,
  price: r.price,
  points: arr(r.points),
  image: r.image,
  bg: r.bg,
  scene: r.scene,
  active: !!r.active,
  sort: r.sort_order,
});

export async function listRooms({ onlyActive = false } = {}) {
  const rows = await q(`SELECT * FROM room_sets ${onlyActive ? 'WHERE active=1' : ''} ORDER BY sort_order, created_at`);
  return rows.map(mapRoom);
}

export function cleanRoom(b) {
  const name = str(b.name, 120);
  if (!name) return { error: 'Room title is required.' };
  const price = int(b.price, -1);
  if (price < 0) return { error: 'Enter a valid price.' };
  return {
    value: {
      name,
      price,
      points: arr(b.points).map((x) => str(x, 140)).filter(Boolean).slice(0, 8),
      image: IMG_RE.test(b.image || '') ? b.image : '',
      bg: HEX_RE.test(b.bg) ? b.bg : '',
      active: b.active === false ? 0 : 1,
      sort: int(b.sort, 0),
    },
  };
}
