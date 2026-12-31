import { adminRoute } from '@/lib/kit';
import { growthGet, growthActions } from '@/lib/growth';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;
export const { GET, POST } = adminRoute(growthGet, growthActions);
