// Google OAuth plus Search Console and Analytics (GA4).
import { getKey, fail, lastSnapshot, saveSnapshot, seal, open, adminRoute } from './kit';
import { q } from './db';
import { SITE_URL } from './site';

export const REDIRECT_URI = SITE_URL + '/api/google/callback';
const SCOPES = ['https://www.googleapis.com/auth/webmasters.readonly', 'https://www.googleapis.com/auth/analytics.readonly'];

export async function authUrl(state) {
  const id = await getKey('GOOGLE_CLIENT_ID');
  if (!id || !(await getKey('GOOGLE_CLIENT_SECRET'))) fail('Add the Google Client ID and secret under API keys first.');
  return 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: id, redirect_uri: REDIRECT_URI, response_type: 'code', scope: SCOPES.join(' '), access_type: 'offline', prompt: 'consent select_account', state });
}

async function token(params) {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: await getKey('GOOGLE_CLIENT_ID'), client_secret: await getKey('GOOGLE_CLIENT_SECRET'), ...params }),
    signal: AbortSignal.timeout(20000),
  });
  const d = await res.json().catch(() => ({}));
  if (!res.ok) fail(d.error_description || d.error || 'Google token request failed.');
  return d;
}

export async function connect(code) {
  const t = await token({ code, grant_type: 'authorization_code', redirect_uri: REDIRECT_URI });
  if (!t.refresh_token) fail('Google did not return a refresh token. Remove the app access and connect again.');
  if (SCOPES.some((s) => !String(t.scope).includes(s))) fail('Tick every permission on the Google screen.');
  await q('INSERT INTO secrets (k,v) VALUES (?,?) ON DUPLICATE KEY UPDATE v=VALUES(v)', ['GOOGLE_REFRESH_TOKEN', seal(t.refresh_token, process.env.SESSION_SECRET)]);
}

async function refreshToken() {
  const [r] = await q("SELECT v FROM secrets WHERE k='GOOGLE_REFRESH_TOKEN'");
  if (!r) return '';
  try { return open(r.v, process.env.SESSION_SECRET); } catch { return ''; }
}
async function accessToken() {
  const rt = await refreshToken();
  if (!rt) fail('Google is not connected. Press "Connect Google" first.');
  return (await token({ refresh_token: rt, grant_type: 'refresh_token' })).access_token;
}

async function post(url, at, body) {
  const res = await fetch(url, { method: 'POST', headers: { Authorization: 'Bearer ' + at, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(30000) });
  const d = await res.json().catch(() => ({}));
  if (!res.ok) fail(d?.error?.message || 'Google error ' + res.status);
  return d.rows || [];
}
const range = (days, lag) => {
  const end = Date.now() - lag * 86400000;
  const iso = (t) => new Date(t).toISOString().slice(0, 10);
  return { startDate: iso(end - (days - 1) * 86400000), endDate: iso(end) };
};

export async function syncSearch() {
  const site = await getKey('SEARCH_CONSOLE_SITE');
  if (!site) fail('Set the Search Console property under API keys.');
  const at = await accessToken();
  const r = range(28, 3); // Search Console data is about 3 days behind
  const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`;
  const [totals, daily, queries, pages] = await Promise.all([{}, { dimensions: ['date'] }, { dimensions: ['query'], rowLimit: 100 }, { dimensions: ['page'], rowLimit: 100 }].map((x) => post(url, at, { ...r, ...x })));
  const row = (x) => ({ key: x.keys?.[0], clicks: x.clicks, impressions: x.impressions, ctr: x.ctr, position: x.position });
  await saveSnapshot('seo', { ...r, totals: row(totals[0] || { clicks: 0, impressions: 0, ctr: 0, position: 0 }), daily: daily.map(row), queries: queries.map(row), pages: pages.map(row) });
}

export async function syncAnalytics() {
  const id = (await getKey('GA_PROPERTY_ID')).replace(/\D/g, '');
  if (!id) fail('Set the Analytics property ID under API keys.');
  const at = await accessToken();
  const r = range(28, 0);
  const run = (dims, metrics, extra = {}) => post(`https://analyticsdata.googleapis.com/v1beta/properties/${id}:runReport`, at, {
    dateRanges: [r], dimensions: dims.map((name) => ({ name })), metrics: metrics.map((name) => ({ name })), ...extra,
  });
  const top = (metric) => ({ orderBys: [{ metric: { metricName: metric }, desc: true }], limit: 25 });
  const [totals, daily, pages, sources, cities] = await Promise.all([
    run([], ['activeUsers', 'sessions', 'screenPageViews', 'engagementRate']),
    run(['date'], ['activeUsers'], { orderBys: [{ dimension: { dimensionName: 'date' } }] }),
    run(['pagePath'], ['screenPageViews', 'activeUsers'], top('screenPageViews')),
    run(['sessionSourceMedium'], ['sessions'], top('sessions')),
    run(['city'], ['activeUsers'], top('activeUsers')),
  ]);
  const n = (row, i) => Number(row?.metricValues?.[i]?.value || 0);
  const list = (rows) => rows.map((x) => ({ key: x.dimensionValues[0].value, a: n(x, 0), b: n(x, 1) }));
  await saveSnapshot('analytics', {
    ...r, users: n(totals[0], 0), sessions: n(totals[0], 1), views: n(totals[0], 2), engagement: n(totals[0], 3),
    daily: daily.map((x) => ({ date: x.dimensionValues[0].value.replace(/(\d{4})(\d\d)(\d\d)/, '$1-$2-$3'), users: n(x, 0) })),
    pages: list(pages), sources: list(sources), cities: list(cities),
  });
}

export const seoRoute = () => adminRoute(
  async () => ({ connected: !!(await refreshToken()), redirectUri: REDIRECT_URI, seo: await lastSnapshot('seo'), analytics: await lastSnapshot('analytics') }),
  {
    syncSeo: () => syncSearch(),
    syncAnalytics: () => syncAnalytics(),
    disconnect: async () => { await q("DELETE FROM secrets WHERE k='GOOGLE_REFRESH_TOKEN'"); },
  },
);
