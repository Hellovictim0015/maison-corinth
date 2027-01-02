// Search title, description and keywords for each page, typed by hand or written by AI.
import { q } from './db';
import { aiJson, aiProvider, fail, clip } from './kit';
import { listProducts } from './catalog';
import { BRAND, TITLE, DESC, KEYWORDS, plain } from './site';

// every page that has its own address in Google (the #sections belong to the home page)
async function allPages() {
  const products = await listProducts();
  const content = await q("SELECT kind, slug, title, excerpt, body, status FROM content_pages");
  return [
    { path: '/', title: 'Home', type: 'Site page', live: true, auto: { title: TITLE, description: DESC }, facts: { page: 'home page', currentTitle: TITLE, about: DESC, keywords: KEYWORDS, products: products.filter((p) => p.active).slice(0, 30).map((p) => p.name) } },
    { path: '/privacy-policy', title: 'Privacy policy', type: 'Site page', live: true, auto: { title: `Privacy policy | ${BRAND}`, description: 'What information My Homi Deco collects, why, who it is shared with and how to contact us about it.' }, facts: { page: 'privacy policy' } },
    { path: '/blog', title: 'Blog', type: 'Site page', live: true, auto: { title: `Blog | ${BRAND}`, description: 'Ideas and guides for decorating walls and ceilings with mouldings.' }, facts: { page: 'list of blog articles', articles: content.filter((c) => c.kind === 'blog').map((c) => c.title) } },
    ...products.map((p) => ({
      path: '/product/' + p.slug, title: p.name, type: 'Product', live: !!p.active,
      auto: { title: `${p.name} | ${BRAND}`, description: plain(p.description, 155) },
      missing: [!p.images?.length && 'photo', !p.shortDescription && 'short description', !p.description && 'description'].filter(Boolean),
      facts: { page: 'product page', name: p.name, priceInRupees: p.price, shortDescription: p.shortDescription, description: plain(p.description, 1500) },
    })),
    ...content.map((c) => {
      const dir = c.kind === 'area' ? 'areas' : 'blog';
      return { path: `/${dir}/${c.slug}`, title: c.title, type: c.kind === 'area' ? 'Location' : 'Blog', live: c.status === 'published', auto: { title: `${c.title} | ${BRAND}`, description: c.excerpt }, facts: { page: c.kind === 'area' ? 'city landing page' : 'blog article', title: c.title, text: plain(c.body, 1500) } };
    }),
  ];
}

export async function pageSeoGet() {
  const saved = await q('SELECT path, title, description, keywords FROM page_seo');
  const map = Object.fromEntries(saved.map((s) => [s.path, s]));
  return {
    aiReady: !!(await aiProvider()).key,
    pages: (await allPages()).map(({ facts, ...p }) => ({ ...p, seo: map[p.path] || null })),
  };
}

async function save(path, s) {
  const title = clip(s.title, 255), description = clip(s.description, 500), keywords = clip(s.keywords, 500);
  if (!title && !description && !keywords) return q('DELETE FROM page_seo WHERE path=?', [path]);
  await q('INSERT INTO page_seo (path, title, description, keywords) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE title=VALUES(title), description=VALUES(description), keywords=VALUES(keywords)', [path, title, description, keywords]);
}

async function suggest(path) {
  const page = (await allPages()).find((p) => p.path === path);
  if (!page) fail('Page not found.');
  const out = await aiJson('page SEO',
    `You write search engine titles and meta descriptions for ${BRAND}, an online shop in India for decorative wall mouldings and corners. Use only the facts given; never invent prices, discounts, delivery promises or reviews.`,
    `Page facts: ${JSON.stringify(page.facts)}\nReturn {"title": string under 60 characters ending with "| ${BRAND}", "description": string of 120 to 155 characters, "keywords": string of 5 to 10 comma separated search phrases}.`);
  if (!out.title || !out.description) fail('The AI reply was empty. Try again.');
  return { title: clip(out.title, 255), description: clip(out.description, 500), keywords: clip(Array.isArray(out.keywords) ? out.keywords.join(', ') : out.keywords, 500) };
}

export const pageSeoActions = {
  // fills the form; nothing is saved until the admin presses Save
  async suggest(b) { return suggest(b.path); },
  // automatic: write and save
  async auto(b) { await save(b.path, await suggest(b.path)); },
  async save(b) {
    if (!(await allPages()).some((p) => p.path === b.path)) fail('Page not found.');
    await save(b.path, b);
  },
};

/* ---------- used by the website ---------- */
export async function savedTitles() {
  try {
    return Object.fromEntries((await q("SELECT path, title FROM page_seo WHERE title<>''")).map((r) => [r.path, r.title]));
  } catch { return {}; }
}

// lays the saved values over a page's normal metadata
export async function withSeo(path, base) {
  let s;
  try { [s] = await q('SELECT title, description, keywords FROM page_seo WHERE path=?', [path]); } catch {}
  if (!s) return base;
  const over = { ...(s.title ? { title: s.title } : {}), ...(s.description ? { description: s.description } : {}) };
  return {
    ...base,
    ...(s.title ? { title: { absolute: s.title } } : {}),
    ...(s.description ? { description: s.description } : {}),
    ...(s.keywords ? { keywords: s.keywords } : {}),
    alternates: { canonical: path },
    openGraph: { type: 'website', siteName: BRAND, url: path, title: TITLE, description: DESC, ...base.openGraph, ...over },
    twitter: { card: 'summary_large_image', title: TITLE, description: DESC, ...base.twitter, ...over },
  };
}
