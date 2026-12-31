import { notFound } from 'next/navigation';
import StoreClient from '../../StoreClient';
import { q } from '@/lib/db';
import { mapProduct } from '@/lib/catalog';
import { getStoreData, storeBodyHtml } from '@/lib/store';
import { SITE_URL, BRAND, abs, uploadUrl, plain, ldJson } from '@/lib/site';
import { withSeo, savedTitles } from '@/lib/page-seo';

export const dynamic = 'force-dynamic';

async function find(slug) {
  const rows = await q('SELECT * FROM products WHERE slug=? AND active=1', [slug]);
  return rows[0] ? mapProduct(rows[0]) : null;
}

export async function generateMetadata({ params }) {
  const p = await find(params.slug);
  if (!p) return { title: 'Product not found', robots: { index: false, follow: false } };
  const desc = plain(p.description, 155) || `${p.name} from ${BRAND}. Order online.`;
  const url = '/product/' + p.slug;
  const images = p.images.length ? [{ url: uploadUrl(p.images[0]), alt: p.name }] : undefined;
  return withSeo(url, {
    title: p.name,
    description: desc,
    alternates: { canonical: url },
    openGraph: { type: 'website', siteName: BRAND, url, title: `${p.name} | ${BRAND}`, description: desc, images },
    twitter: { card: images ? 'summary_large_image' : 'summary', title: `${p.name} | ${BRAND}`, description: desc, images: images && [images[0].url] },
  });
}

export default async function ProductPage({ params }) {
  const p = await find(params.slug);
  if (!p) notFound();
  const [data, html] = await Promise.all([getStoreData(), storeBodyHtml()]);
  const cat = data.categories.find((c) => c.id === p.categoryId);
  const url = abs('/product/' + p.slug);
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: p.name,
      description: plain(p.description, 500) || p.name,
      sku: p.id,
      url,
      ...(p.images.length ? { image: p.images.map(uploadUrl) } : {}),
      ...(cat ? { category: cat.name } : {}),
      brand: { '@type': 'Brand', name: BRAND },
      offers: { '@type': 'Offer', url, priceCurrency: 'INR', price: String(p.price), availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition', seller: { '@type': 'Organization', name: BRAND } },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL + '/' },
        ...(cat ? [{ '@type': 'ListItem', position: 2, name: cat.name, item: SITE_URL + '/#shop-' + cat.slug }] : []),
        { '@type': 'ListItem', position: cat ? 3 : 2, name: p.name, item: url },
      ],
    },
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
      {/* plain text copy for crawlers and readers without JavaScript */}
      <article className="sr-only">
        <h2>{p.name}</h2>
        {cat && <p>{cat.name}</p>}
        <p>{p.description}</p>
        {p.specs.length > 0 && <ul>{p.specs.map((s) => <li key={s}>{s}</li>)}</ul>}
        <p>Price: ₹{p.price}</p>
      </article>
      <StoreClient html={html} data={{ ...data, seoTitles: await savedTitles() }} initialHash={'product-' + p.id} />
    </>
  );
}
