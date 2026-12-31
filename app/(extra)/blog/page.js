import { published } from '@/lib/content';
import { withSeo } from '@/lib/page-seo';
export const dynamic = 'force-dynamic';
const base = { title: 'Blog', description: 'Ideas and guides for decorating walls and ceilings with mouldings.', alternates: { canonical: '/blog' } };
export const generateMetadata = () => withSeo('/blog', base);

export default async function Blog() {
  const posts = await published('blog');
  return (
    <>
      <h1>Ideas for your walls</h1>
      {posts.map((p) => <a className="xcard" key={p.slug} href={'/blog/' + p.slug}><h2>{p.title}</h2><p className="muted">{p.excerpt}</p></a>)}
      {!posts.length && <p>New articles are coming soon.</p>}
    </>
  );
}
