import { notFound } from 'next/navigation';
import { published } from '@/lib/content';
import Article from '../../Article';
import { withSeo } from '@/lib/page-seo';
export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const p = await published('area', params.slug);
  if (!p) return {};
  const path = '/areas/' + p.slug;
  return withSeo(path, { title: p.title, description: p.excerpt, alternates: { canonical: path } });
}
export default async function Page({ params }) {
  const p = await published('area', params.slug);
  if (!p) notFound();
  return <Article page={p} />;
}
