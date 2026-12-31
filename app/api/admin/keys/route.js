import { adminRoute, keyStatus, setKey, KEY_FIELDS } from '@/lib/kit';
export const dynamic = 'force-dynamic';

export const { GET, POST } = adminRoute(
  async () => ({ fields: await keyStatus() }),
  {
    // only the fields that were sent change; "clear" removes one
    async saveKeys(b) {
      for (const [, key] of KEY_FIELDS) {
        const v = String(b.values?.[key] ?? '').trim().slice(0, 2000);
        if (b.values && key in b.values) await setKey(key, v);
      }
    },
  },
);
