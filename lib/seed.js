// Starter catalogue, created once in an empty database. Edit everything from /admin.
export const SEED_CATEGORIES = [
  { name: 'Corners', slug: 'corners' },
  { name: 'Curved', slug: 'curved' },
  { name: 'Lights', slug: 'lights' },
  { name: 'Props', slug: 'props' },
  { name: 'Craft kits', slug: 'craft-kits' },
];

export const SEED_PRODUCTS = [
  { id: 'acanthus', name: 'Acanthus corner, set of 4', short: 'Acanthus corner', cat: 'Corners', style: 'acanthus', price: 649, tag: 'Best seller', featured: true, desc: 'Leaf and scroll corner for formal living room panels.', specs: ['Leaf + scroll', '148 mm', '4 pcs'] },
  { id: 'palmette', name: 'Palmette corner, set of 4', short: 'Palmette corner', cat: 'Corners', style: 'palmette', price: 699, featured: true, desc: 'A fanned palmette with a quieter, symmetrical shape.', specs: ['Fan motif', '148 mm', '4 pcs'] },
  { id: 'ribbon', name: 'Ribbon corner, set of 4', short: 'Ribbon corner', cat: 'Corners', style: 'ribbon', price: 549, tag: 'New', featured: true, desc: 'A light wave and bead pattern for smaller walls.', specs: ['Wave + bead', '148 mm', '4 pcs'] },
  { id: 'arch', name: 'Curved arch moulding', short: 'Curved arch', cat: 'Curved', style: 'arch', price: 899, featured: true, desc: 'Curved sections for niches, doorways and headboards.', specs: ['Half-round', '680 mm', '1 pc'] },
  { id: 'urn', name: 'Classical urn', short: 'Classical urn', cat: 'Props', style: 'urn', price: 999, featured: true, desc: 'A console-table urn for flowers or on its own.', specs: ['Fluted belly', '320 mm', '1 pc'] },
  { id: 'sconce', name: 'Twin-arm sconce', short: 'Twin-arm sconce', cat: 'Lights', style: '', price: 1899, desc: 'A two-candle wall light to flank a centre panel.', specs: [] },
  { id: 'gildkit', name: 'Gilding craft kit', short: 'Gilding craft kit', cat: 'Craft kits', style: '', price: 799, desc: 'Everything to give a plain moulding a gilded look.', specs: [] },
];

export const DEFAULT_COLORS = [
  { name: 'Antique gold', hex: '#d9ae56' },
  { name: 'Ivory plaster', hex: '#efe9da' },
  { name: 'Sage patina', hex: '#93c3aa' },
  { name: 'Rose gold', hex: '#e6ab96' },
];
