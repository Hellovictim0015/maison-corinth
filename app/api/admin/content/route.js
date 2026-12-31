import { adminRoute } from '@/lib/kit';
import { contentGet, contentActions } from '@/lib/content';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;
export const { GET, POST } = adminRoute(contentGet, contentActions);
