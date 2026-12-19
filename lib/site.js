// Central place for everything search engines and social previews need to know about the site.
export const SITE_URL = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');
export const BRAND = 'Maison Corinth';
export const TITLE = 'Maison Corinth | Decorative Wall Mouldings, Corners & Ornaments';
export const DESC =
  'Classical wall mouldings, ornamental corners, curved arches, lights and gold finishes for living rooms, bedrooms and ceilings. Design your own wall, try pieces on a photo of your wall, and order online.';
export const KEYWORDS = [
  'wall mouldings', 'decorative wall corners', 'ornamental corners', 'classical wall decor', 'gold wall moulding',
  'wall panel mouldings', 'ceiling decoration', 'POP wall design', 'luxury wall decor', 'DIY wall decoration kit', 'wall decor India',
];

export const abs = (p) => SITE_URL + (String(p).startsWith('/') ? p : '/' + p);
export const uploadUrl = (f) => abs('/uploads/' + f);
export const plain = (s, n = 160) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);
// safe to embed inside a <script type="application/ld+json"> tag
export const ldJson = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
