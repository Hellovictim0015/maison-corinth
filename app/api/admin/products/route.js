import { isAdmin, logAction } from '@/lib/auth';
import { q } from '@/lib/db';
import { listProducts, cleanProduct, uniqueSlug } from '@/lib/catalog';
import { json, body, uid } from '@/lib/util';
export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  return json(await listProducts());
}

export async function POST(req) {
  if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
  const { value: v, error } = cleanProduct(await body(req));
  if (error) return json({ error }, 400);
  const id = uid().slice(0, 13);
  await q(
    `INSERT INTO products (id,name,short_name,slug,category_id,price,sizes,mrp,tag,short_desc,description,specs,images,colors,bg,bg2,style,featured,active,sort_order)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,-1)`,
    [id, v.name, v.short, await uniqueSlug('products', v.name), v.categoryId, v.price, JSON.stringify(v.sizes), v.mrp, v.tag, v.shortDescription, v.description, JSON.stringify(v.specs), JSON.stringify(v.images), JSON.stringify(v.colors), v.bg, v.bg2, v.style, v.featured, v.active],
  );
  await logAction(req, 'product.create', v.name);
  return json({ ok: true, id });
}
