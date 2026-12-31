import StoreClient from './StoreClient';
import { getStoreData, storeBodyHtml } from '@/lib/store';
import { SITE_URL, BRAND, DESC, abs, uploadUrl, ldJson } from '@/lib/site';
import { withSeo, savedTitles } from '@/lib/page-seo';

export const dynamic = 'force-dynamic';

export const generateMetadata = () => withSeo('/', {});

export default async function Home() {
  const [data, html] = await Promise.all([getStoreData(), storeBodyHtml()]);
  const s = data.settings || {};
  const org = {
    '@context': 'https://schema.org',
    '@type': 'HomeGoodsStore',
    '@id': SITE_URL + '/#business',
    name: BRAND,
    url: SITE_URL + '/',
    description: DESC,
    ...(data.products.find((x) => x.images?.length) ? { image: uploadUrl(data.products.find((x) => x.images?.length).images[0]) } : {}),
    logo: abs('/icon.png'),
    ...(s.phone ? { telephone: s.phone } : {}),
    ...(s.email ? { email: s.email } : {}),
    ...(s.address ? { address: { '@type': 'PostalAddress', streetAddress: s.address, addressCountry: 'IN' } } : {}),
    ...(s.hours ? { openingHours: s.hours } : {}),
    areaServed: 'IN',
  };
  const site = { '@context': 'https://schema.org', '@type': 'WebSite', '@id': SITE_URL + '/#website', url: SITE_URL + '/', name: BRAND, inLanguage: 'en-IN' };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([org, site]) }} />
      <StoreClient html={html} data={{ ...data, seoTitles: await savedTitles() }} />
    </>
  );
}
