import { adminRoute } from '@/lib/kit';
import { vaultGet, vaultActions } from '@/lib/crm';
export const dynamic = 'force-dynamic';
export const { GET, POST } = adminRoute(vaultGet, vaultActions);
