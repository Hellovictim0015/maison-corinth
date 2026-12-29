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
  sizes: arr(r.sizes),
  mrp: r.mrp,
  tag: r.tag,
  shortDescription: r.short_desc || '',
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

function cleanSizes(list) {
  const sizes = [];
  for (const s of arr(list).slice(0, 8)) {
    const name = str(s?.name, 40);
    const price = int(s?.price, 0);
    const width = Math.round(Number(s?.width) * 100) / 100 || 0;
    const height = Math.round(Number(s?.height) * 100) / 100 || 0;
    if (!name && !price && !width && !height) continue; // an untouched row
    if (!name) return { error: 'Give every size a name, e.g. Small.' };
    if (price <= 0) return { error: `Enter the price for size "${name}".` };
    if (width < 0 || height < 0 || !width !== !height) return { error: `Enter both width and height for size "${name}", or leave both empty.` };
    if (sizes.some((x) => x.name.toLowerCase() === name.toLowerCase())) return { error: `Two sizes are called "${name}".` };
    sizes.push({ name, price, width, height, unit: s.unit === 'mm' ? 'mm' : 'cm' });
  }
  return { sizes };
}

export function cleanProduct(b) {
  const name = str(b.name, 200);
  if (!name) return { error: 'Product name is required.' };
  const { sizes, error } = cleanSizes(b.sizes);
  if (error) return { error };
  // with sizes, the listed price is the cheapest size
  const price = sizes.length ? Math.min(...sizes.map((s) => s.price)) : int(b.price, -1);
  if (price < 0) return { error: 'Enter a valid price.' };
  const mrp = sizes.length || b.mrp === '' || b.mrp == null ? null : int(b.mrp, 0) || null;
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
      sizes,
      mrp,
      tag: str(b.tag, 40),
      shortDescription: str(b.shortDescription, 200),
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
