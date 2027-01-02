import { listProducts } from '@/lib/catalog';
import { published } from '@/lib/content';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function sitemap() {
  let products = [];
  try {
    products = await listProducts({ onlyActive: true });
  } catch {}
  let posts = [], areas = [];
  try {
    [posts, areas] = [await published('blog'), await published('area')];
  } catch {}
  const content = (list, dir) => list.map((p) => ({ url: `${SITE_URL}/${dir}/${p.slug}`, lastModified: new Date(p.updatedAt), priority: 0.6 }));
  return [
    ...content(posts, 'blog'),
    ...content(areas, 'areas'),
    { url: SITE_URL + '/privacy-policy', priority: 0.3 },
    { url: SITE_URL + '/', lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    ...products.map((p) => ({
      url: `${SITE_URL}/product/${p.slug}`,
      lastModified: p.createdAt ? new Date(p.createdAt) : new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    })),
  ];
}
