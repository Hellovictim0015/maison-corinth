import { adminRoute } from '@/lib/kit';
import { leadsGet, leadActions } from '@/lib/crm';
export const dynamic = 'force-dynamic';
export const { GET, POST } = adminRoute(leadsGet, leadActions);
