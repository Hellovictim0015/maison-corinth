// AI analysis, recommendations, blog posts and city (location) pages.
import { q } from './db';
import { aiJson, aiProvider, fail, clip, getKey, lastSnapshot, saveSnapshot } from './kit';
import { listProducts } from './catalog';
import { saveUpload } from './files';
import { slugify } from './util';

const SHOP = 'My Homi Deco (a brand of Purab Enterprises), an online shop in India selling decorative wall and ceiling mouldings, ornamental corners, arches, lights and DIY decoration kits.';
const HONEST = 'Use only facts you are given. Never invent prices, discounts, statistics, reviews, awards or delivery promises.';

async function freeSlug(kind, base) {
  const rows = await q('SELECT slug FROM content_pages WHERE kind=?', [kind]);
  const used = new Set(rows.map((r) => r.slug));
  let slug = base;
  for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

// AI replies are plain text: "## " starts a heading, blank lines split paragraphs.
async function writeArticle(job, instruction) {
  const products = (await listProducts({ onlyActive: true })).slice(0, 30).map((p) => p.name).join('; ');
  const out = await aiJson(job,
    `You write helpful, plain-English web content for ${SHOP} ${HONEST} Format the body as plain text with "## " for headings and blank lines between paragraphs, no HTML.`,
    `${instruction}\nProducts we sell: ${products}\nReturn {"title": string, "excerpt": string (under 160 characters), "body": string}.`);
  if (!out.title || !out.body) fail('The AI reply had no title or body. Try again.');
  return { title: clip(out.title, 255), excerpt: clip(out.excerpt, 500), body: String(out.body).slice(0, 60000) };
}

async function makeImage(prompt) {
  if (!(await getKey('OPENAI_API_KEY'))) fail('Cover images need an OpenAI API key; Claude does not create images.');
  const res = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + (await getKey('OPENAI_API_KEY')), 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: process.env.OPENAI_IMAGE_MODEL || 'gpt-image-2.6-sunburst', prompt, size: '1536x1024', output_format: 'webp', n: 1 }),
    signal: AbortSignal.timeout(180000),
  });
  const d = await res.json().catch(() => ({}));
  if (!res.ok || !d.data?.[0]?.b64_json) fail(d?.error?.message || 'Image could not be created.');
  return saveUpload(new File([Buffer.from(d.data[0].b64_json, 'base64')], 'cover.webp', { type: 'image/webp' }));
}

export async function contentGet() {
  return {
    aiReady: !!(await aiProvider()).key,
    pages: await q('SELECT id, kind, slug, title, excerpt, body, image, city, status, updated_at AS updatedAt FROM content_pages ORDER BY id DESC'),
    recommendations: await q('SELECT id, category, priority, title, detail, status, created_at AS createdAt FROM recommendations ORDER BY id DESC LIMIT 200'),
    logs: await q('SELECT id, job, ok, tokens, message, created_at AS createdAt FROM ai_logs ORDER BY id DESC LIMIT 50'),
    report: await lastSnapshot('ai'),
  };
}

export const contentActions = {
  async analyze() {
    const products = await listProducts();
    const [orders] = await q("SELECT COUNT(*) n, COALESCE(SUM(total),0) revenue FROM orders WHERE status NOT IN ('pending_payment','payment_failed','cancelled')");
    const [enq] = await q('SELECT COUNT(*) n FROM enquiries');
    const seo = await lastSnapshot('seo');
    const ga = await lastSnapshot('analytics');
    const facts = {
      products: products.map((p) => ({ name: p.name, price: p.price, live: !!p.active, photos: p.images?.length || 0, description: (p.description || '').length })),
      paidOrders: orders.n, revenue: Number(orders.revenue), enquiries: enq.n,
      search: seo ? { totals: seo.totals, queries: seo.queries.slice(0, 30), pages: seo.pages.slice(0, 20) } : 'not connected',
      analytics: ga ? { users: ga.users, sessions: ga.sessions, pages: ga.pages.slice(0, 15), sources: ga.sources.slice(0, 10) } : 'not connected',
    };
    const out = await aiJson('analysis', `You are a practical e-commerce and SEO consultant for ${SHOP} ${HONEST}`,
      `Data: ${JSON.stringify(facts).slice(0, 30000)}\nReturn {"summary": string, "recommendations": [{"category": "SEO"|"Products"|"Content"|"Sales", "priority": "high"|"medium"|"low", "title": string, "detail": string}]} with at most 8 recommendations.`);
    await saveSnapshot('ai', { summary: clip(out.summary, 4000) });
    for (const r of (out.recommendations || []).slice(0, 8)) {
      await q('INSERT INTO recommendations (category, priority, title, detail) VALUES (?,?,?,?)', [clip(r.category, 40), clip(r.priority, 10), clip(r.title, 255), clip(r.detail, 3000)]);
    }
  },
  async recStatus(b) {
    if (!['pending', 'approved', 'rejected', 'done'].includes(b.status)) fail('Unknown status.');
    await q('UPDATE recommendations SET status=? WHERE id=?', [b.status, b.id]);
  },
  async topics() {
    const done = (await q("SELECT title FROM content_pages WHERE kind='blog'")).map((x) => x.title).join('; ');
    const out = await aiJson('topics', `You plan blog topics for ${SHOP}`, `Already written: ${done || 'none'}\nReturn {"topics": [8 new blog titles people in India would search for]}.`);
    return { topics: (out.topics || []).slice(0, 8).map((t) => clip(t, 200)) };
  },
  async writeBlog(b) {
    const topic = clip(b.title, 200);
    if (!topic) fail('Type a topic first.');
    const a = await writeArticle('blog', `Write a 600-900 word blog article on: ${topic}`);
    await q("INSERT INTO content_pages (kind, slug, title, excerpt, body) VALUES ('blog',?,?,?,?)", [await freeSlug('blog', slugify(a.title)), a.title, a.excerpt, a.body]);
  },
  async writeLocation(b) {
    const city = clip(b.city, 120);
    if (!city) fail('Type a city name.');
    const focus = clip(b.focus, 120) || 'wall mouldings';
    const a = await writeArticle('location', `Write a 350-500 word landing page for people in ${city}, India looking for ${focus}. We sell online and deliver; do not claim to have a shop or office in ${city}.`);
    await q("INSERT INTO content_pages (kind, slug, title, excerpt, body, city) VALUES ('area',?,?,?,?,?)", [await freeSlug('area', slugify(`${focus} ${city}`)), a.title, a.excerpt, a.body, city]);
  },
  // by hand, without AI
  async newPage(b) {
    const title = clip(b.title, 255);
    if (!title) fail('Type a title.');
    const kind = b.kind === 'area' ? 'area' : 'blog';
    await q('INSERT INTO content_pages (kind, slug, title, body) VALUES (?,?,?,?)', [kind, await freeSlug(kind, slugify(title)), title, '']);
  },
  async savePage(b) {
    const title = clip(b.title, 255);
    if (!title) fail('Title cannot be empty.');
    const status = b.status === 'published' ? 'published' : 'draft';
    if (status === 'published' && !clip(b.body, 60000)) fail('Write the text before publishing.');
    const image = /^[a-f0-9-]{36}\.\w+$/.test(b.image || '') ? b.image : '';
    await q('UPDATE content_pages SET title=?, excerpt=?, body=?, image=?, status=? WHERE id=?', [title, clip(b.excerpt, 500), String(b.body || '').slice(0, 60000), image, status, b.id]);
  },
  async cover(b) {
    const [p] = await q('SELECT title FROM content_pages WHERE id=?', [b.id]);
    if (!p) fail('Page not found.');
    const image = await makeImage(`Photorealistic interior photograph of an elegant Indian room with classical wall mouldings, for an article titled "${p.title}". No text, no logos.`);
    await q('UPDATE content_pages SET image=? WHERE id=?', [image, b.id]);
    return { image };
  },
  async deletePage(b) { await q('DELETE FROM content_pages WHERE id=?', [b.id]); },
};

export async function published(kind, slug) {
  const cols = 'slug, title, excerpt, body, image, city, updated_at AS updatedAt';
  if (slug) return (await q(`SELECT ${cols} FROM content_pages WHERE kind=? AND slug=? AND status='published'`, [kind, slug]))[0] || null;
  return q(`SELECT ${cols} FROM content_pages WHERE kind=? AND status='published' ORDER BY id DESC`, [kind]);
}
