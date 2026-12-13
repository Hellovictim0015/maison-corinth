import StoreClient from './StoreClient';
import { getStoreData, storeBodyHtml } from '@/lib/store';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const [data, html] = await Promise.all([getStoreData(), storeBodyHtml()]);
  return <StoreClient html={html} data={data} />;
}
