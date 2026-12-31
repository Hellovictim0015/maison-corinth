// Shared plumbing: admin API wrapper, encrypted API keys, AI calls and snapshots.
import Anthropic from '@anthropic-ai/sdk';
import crypto from 'crypto';
import { isAdmin, logAction } from './auth';
import { q } from './db';
import { json, body } from './util';

export class UserError extends Error {}
export const fail = (m) => { throw new UserError(m); };
export const clip = (v, max = 200) => String(v ?? '').trim().slice(0, max);

// One admin endpoint per section: GET returns its data, POST runs { action, ... }.
export function adminRoute(get, actions) {
  const run = async (fn) => {
    if (!isAdmin()) return json({ error: 'Unauthorized' }, 401);
    try {
      return json((await fn()) ?? { ok: true });
    } catch (e) {
      if (!(e instanceof UserError)) console.error(e);
      return json({ error: e.message || 'Something went wrong.' }, 400);
    }
  };
  return {
    GET: (req) => run(() => get(new URL(req.url).searchParams)),
    POST: (req) => run(async () => {
      const b = await body(req);
      const fn = Object.hasOwn(actions, b.action) ? actions[b.action] : null;
      if (!fn) fail('Unknown action.');
      const out = await fn(b, req);
      await logAction(req, b.action, b.title || b.name || b.id || '');
      return out;
    }),
  };
}

/* ---------- encryption ---------- */
const keyFrom = (s) => crypto.createHash('sha256').update(s).digest();
export function seal(text, secret) {
  if (!text) return '';
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', keyFrom(secret), iv);
  const data = Buffer.concat([c.update(String(text), 'utf8'), c.final()]);
  return [iv, c.getAuthTag(), data].map((b) => b.toString('hex')).join(':');
}
export function open(stored, secret) {
  if (!stored) return '';
  const [iv, tag, data] = String(stored).split(':').map((x) => Buffer.from(x, 'hex'));
  const d = crypto.createDecipheriv('aes-256-gcm', keyFrom(secret), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(data), d.final()]).toString('utf8');
}

/* ---------- API keys entered in Admin -> API keys ---------- */
export const KEY_FIELDS = [
  ['AI', 'AI_PROVIDER', 'Which AI writes the text', false, [['', 'Automatic (OpenAI if its key is set)'], ['openai', 'OpenAI'], ['claude', 'Claude']]],
  ['AI', 'OPENAI_API_KEY', 'OpenAI API key', true],
  ['AI', 'ANTHROPIC_API_KEY', 'Claude API key', true],
  ['Google', 'GOOGLE_CLIENT_ID', 'OAuth Client ID'],
  ['Google', 'GOOGLE_CLIENT_SECRET', 'OAuth Client secret', true],
  ['Google', 'SEARCH_CONSOLE_SITE', 'Search Console property (e.g. sc-domain:myhomideco.com)'],
  ['Google', 'GA_PROPERTY_ID', 'Analytics property ID (numbers only)'],
  ['Google', 'GA_MEASUREMENT_ID', 'Analytics measurement ID (G-XXXXXXX), added to the website'],
  ['Google', 'PLACES_API_KEY', 'Places API key (Lead Outreach search)', true],
  ['Fast2SMS', 'FAST2SMS_API_KEY', 'Fast2SMS API key', true],
  ['Fast2SMS', 'FAST2SMS_WHATSAPP_MESSAGE_ID', 'WhatsApp template Message ID'],
  ['Fast2SMS', 'FAST2SMS_SENDER_ID', 'DLT Sender ID'],
  ['Fast2SMS', 'FAST2SMS_MESSAGE_ID', 'DLT SMS Message ID'],
  ['Email', 'SMTP_HOST', 'SMTP host'],
  ['Email', 'SMTP_PORT', 'SMTP port (587 or 465)'],
  ['Email', 'SMTP_USER', 'SMTP user'],
  ['Email', 'SMTP_PASSWORD', 'SMTP password', true],
  ['Email', 'FROM_EMAIL', 'From email'],
  ['Email', 'FROM_NAME', 'From name'],
  ['Email', 'BUSINESS_ADDRESS', 'Postal address shown in the email footer'],
  ['Email', 'OUTREACH_DAILY_LIMIT', 'Emails per day (default 30)'],
];
const appSecret = () => process.env.SESSION_SECRET;

export async function getKey(name) {
  const [row] = await q('SELECT v FROM secrets WHERE k=?', [name]);
  if (row) {
    try { return open(row.v, appSecret()); } catch {} // SESSION_SECRET changed
  }
  return process.env[name] || '';
}
export async function setKey(name, value) {
  if (!value) return void (await q('DELETE FROM secrets WHERE k=?', [name]));
  await q('INSERT INTO secrets (k,v) VALUES (?,?) ON DUPLICATE KEY UPDATE v=VALUES(v)', [name, seal(value, appSecret())]);
}
export async function keyStatus() {
  return Promise.all(KEY_FIELDS.map(async ([group, key, label, secret, options]) => {
    const v = await getKey(key);
    return { group, key, label, options, secret: !!secret, set: !!v, value: secret ? '' : v };
  }));
}

/* ---------- snapshots (SEO, analytics, OAuth token, AI report) ---------- */
export async function saveSnapshot(kind, data) {
  await q('INSERT INTO snapshots (kind, data) VALUES (?,?)', [kind, JSON.stringify(data)]);
}
export async function lastSnapshot(kind) {
  const [r] = await q('SELECT data, created_at FROM snapshots WHERE kind=? ORDER BY id DESC LIMIT 1', [kind]);
  return r ? { ...r.data, syncedAt: r.created_at } : null;
}

/* ---------- AI: OpenAI or Claude, whichever is chosen under API keys ---------- */
export async function aiProvider() {
  const chosen = await getKey('AI_PROVIDER');
  const claude = chosen ? chosen === 'claude' : !(await getKey('OPENAI_API_KEY')) && !!(await getKey('ANTHROPIC_API_KEY'));
  const name = claude ? 'Claude' : 'OpenAI';
  return { claude, name, key: await getKey(claude ? 'ANTHROPIC_API_KEY' : 'OPENAI_API_KEY') };
}

async function askOpenAI(key, system, user) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-5.4-mini',
      response_format: { type: 'json_object' },
      messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
    }),
    signal: AbortSignal.timeout(120000),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) fail(data?.error?.message || 'OpenAI error ' + res.status);
  return { text: data.choices?.[0]?.message?.content, tokens: data.usage?.total_tokens };
}

async function askClaude(key, system, user) {
  const client = new Anthropic({ apiKey: key, timeout: 240000 });
  let msg;
  try {
    msg = await client.beta.messages.stream({
      model: process.env.ANTHROPIC_MODEL || 'claude-opus-5-6',
      max_tokens: 16000,
      output_config: { effort: 'medium' },
      // if the model declines a request, the API retries it on a fallback model
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system,
      messages: [{ role: 'user', content: user }],
    }).finalMessage();
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) fail('The Claude API key was not accepted. Check it under API keys.');
    if (e instanceof Anthropic.RateLimitError) fail('Claude rate limit reached. Try again in a minute.');
    if (e instanceof Anthropic.APIError) fail('Claude error: ' + e.message);
    throw e;
  }
  if (msg.stop_reason === 'refusal') fail('Claude declined this request.');
  if (msg.stop_reason === 'max_tokens') fail('The Claude reply was cut off. Try again with a narrower topic.');
  const text = msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
  return { text, tokens: msg.usage.input_tokens + msg.usage.output_tokens };
}

export async function aiJson(job, system, user) {
  const ai = await aiProvider();
  if (!ai.key) fail(`${ai.name} API key is not set. Add it under API keys.`);
  const log = (ok, tokens, message) => q('INSERT INTO ai_logs (job, ok, tokens, message) VALUES (?,?,?,?)', [job, ok, tokens || 0, clip(message, 1000)]);
  try {
    const { text, tokens } = await (ai.claude ? askClaude : askOpenAI)(ai.key, system + ' Reply with a single JSON object and nothing else.', user);
    let out;
    // Claude may wrap the object in a code fence, so read from the first brace to the last
    try { out = JSON.parse(String(text).slice(String(text).indexOf('{'), String(text).lastIndexOf('}') + 1)); }
    catch { fail('The AI reply was not readable. Try again.'); }
    await log(1, tokens, ai.name);
    return out;
  } catch (e) {
    await log(0, 0, e.message);
    throw e;
  }
}
