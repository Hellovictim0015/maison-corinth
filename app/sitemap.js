import { listProducts } from '@/lib/catalog';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function sitemap() {
  let products = [];
  try {
    products = await listProducts({ onlyActive: true });
  } catch {}
  return [
    { url: SITE_URL + '/', lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    ...products.map((p) => ({
      url: `${SITE_URL}/product/${p.slug}`,
      lastModified: p.createdAt ? new Date(p.createdAt) : new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    })),
  ];
}
