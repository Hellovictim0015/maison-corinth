import { adminRoute } from '@/lib/kit';
import { pageSeoGet, pageSeoActions } from '@/lib/page-seo';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;
export const { GET, POST } = adminRoute(pageSeoGet, pageSeoActions);
