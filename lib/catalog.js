import { q } from './db';
import { slugify, str, int, IMG_RE, HEX_RE, STYLES } from './util';
import { removeUploads } from './files';

export const mapCategory = (r) => ({ id: r.id, name: r.name, slug: r.slug, image: r.image, sort: r.sort_order });

const arr = (v) => (Array.isArray(v) ? v : []);

export const mapProduct = (r) => ({
  id: r.id,
  name: r.name,
  shortName: r.short_name || r.name,
  slug: r.slug,
  categoryId: r.category_id,
  price: r.price,
  mrp: r.mrp,
  tag: r.tag,
  description: r.description || '',
  specs: arr(r.specs),
  images: arr(r.images),
  colors: arr(r.colors),
  bg: r.bg,
  bg2: r.bg2,
  style: r.style,
  featured: !!r.featured,
  active: !!r.active,
  sort: r.sort_order,
  createdAt: r.created_at,
});

export async function listCategories() {
  return (await q('SELECT * FROM categories ORDER BY sort_order, name')).map(mapCategory);
}
export async function listProducts({ onlyActive = false } = {}) {
  const rows = await q(`SELECT * FROM products ${onlyActive ? 'WHERE active=1' : ''} ORDER BY featured DESC, sort_order, created_at DESC`);
  return rows.map(mapProduct);
}

export function cleanProduct(b) {
  const name = str(b.name, 200);
  if (!name) return { error: 'Product name is required.' };
  const price = int(b.price, -1);
  if (price < 0) return { error: 'Enter a valid price.' };
  const mrp = b.mrp === '' || b.mrp == null ? null : int(b.mrp, 0) || null;
  const images = arr(b.images).filter((f) => IMG_RE.test(f)).slice(0, 8);
  const colors = arr(b.colors)
    .map((c) => ({ name: str(c?.name, 40), hex: HEX_RE.test(c?.hex) ? c.hex : '#d9ae56', image: IMG_RE.test(c?.image || '') ? c.image : '' }))
    .filter((c) => c.name)
    .slice(0, 12);
  const specs = arr(b.specs).map((s) => str(s, 60)).filter(Boolean).slice(0, 6);
  const style = STYLES.includes(b.style) ? b.style : '';
  return {
    value: {
      name,
      short: str(b.shortName, 120),
      categoryId: str(b.categoryId, 36) || null,
      price,
      mrp,
      tag: str(b.tag, 40),
      description: str(b.description, 3000),
      specs,
      images,
      colors,
      bg: HEX_RE.test(b.bg) ? b.bg : '',
      bg2: HEX_RE.test(b.bg2) ? b.bg2 : '',
      style,
      featured: b.featured ? 1 : 0,
      active: b.active === false ? 0 : 1,
    },
  };
}

export async function uniqueSlug(table, base, exceptId) {
  let slug = slugify(base),
    n = 1;
  for (;;) {
    const rows = await q(`SELECT id FROM ${table} WHERE slug=? ${exceptId ? 'AND id<>?' : ''}`, exceptId ? [slug, exceptId] : [slug]);
    if (!rows.length) return slug;
    slug = slugify(base) + '-' + ++n;
  }
}

/** delete uploaded files that no product / category references any more */
export async function pruneUnused(files) {
  const unused = [];
  for (const f of new Set(files.filter(Boolean))) {
    const [a] = await q('SELECT COUNT(*) n FROM products WHERE CAST(images AS CHAR) LIKE ? OR CAST(colors AS CHAR) LIKE ?', [`%${f}%`, `%${f}%`]);
    const [b] = await q('SELECT COUNT(*) n FROM categories WHERE image=?', [f]);
    const [c] = await q('SELECT COUNT(*) n FROM room_sets WHERE image=?', [f]);
    if (!a.n && !b.n && !c.n) unused.push(f);
  }
  await removeUploads(unused);
}

export const filesOfProduct = (p) => [...arr(p.images), ...arr(p.colors).map((c) => c.image)];
