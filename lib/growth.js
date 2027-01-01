// WhatsApp marketing, social account planner and email lead outreach.
import crypto from 'crypto';
import { lookup } from 'dns/promises';
import net from 'net';
import nodemailer from 'nodemailer';
import { q } from './db';
import { getSettings } from './settings';
import { aiJson, fail, clip, getKey } from './kit';
import { SITE_URL } from './site';
import { fast2sms, fill, personalised } from './fast2sms';

const phone10 = (v) => { const d = String(v || '').replace(/\D/g, '').slice(-10); return d.length === 10 ? d : ''; };
const EMAIL = /^[^@\s,;<>]+@[^@\s,;<>]+\.[^@\s,;<>]+$/;

/* ---------- WhatsApp campaigns, through the same Meta Cloud API account as the OTP login ---------- */
async function audience(which, text) {
  if (which === 'pasted') return String(text || '').split('\n').map((line) => { const [a, b] = line.split(','); return { phone: phone10(a), name: clip(b, 120) }; });
  if (which === 'enquiries') return (await q('SELECT phone, name FROM enquiries')).map((r) => ({ phone: phone10(r.phone), name: r.name }));
  const rows = await q('SELECT phone, name FROM users UNION ALL SELECT phone, name FROM orders');
  return rows.map((r) => ({ phone: phone10(r.phone), name: r.name }));
}

async function sendTemplate(to, c, name) {
  const s = await getSettings();
  if (!s.waToken || !s.waPhoneId) fail('Add the WhatsApp phone number ID and token under Settings.');
  const res = await fetch(`https://graph.facebook.com/v20.0/${encodeURIComponent(s.waPhoneId)}/messages`, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + s.waToken, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messaging_product: 'whatsapp', to: '91' + to, type: 'template',
      template: { name: c.template, language: { code: c.lang }, ...(c.use_name ? { components: [{ type: 'body', parameters: [{ type: 'text', text: name || 'there' }] }] } : {}) },
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({})))?.error?.message || 'WhatsApp error ' + res.status);
}

/* what a new campaign or a test send needs, taken from the form */
async function campaignFields(b) {
  const route = ['f2s_wa', 'f2s_dlt', 'f2s_q', 'meta'].includes(b.route) ? b.route : 'meta';
  const f = { route, template: clip(b.template, 120), lang: clip(b.lang, 10) || 'en', use_name: route === 'meta' && b.useName ? 1 : 0, message: '', sender: '' };
  if (route === 'meta') {
    const s = await getSettings();
    if (!s.waToken || !s.waPhoneId) fail('Add the WhatsApp phone number ID and token under Settings.');
    if (!f.template) fail('Type the approved template name.');
    return f;
  }
  if (!(await getKey('FAST2SMS_API_KEY'))) fail('Add the Fast2SMS API key first.');
  f.message = clip(b.message, 1000);
  if (route === 'f2s_q') {
    if (!f.message) fail('Write the message.');
    f.template = 'Quick SMS';
  } else if (!f.template) fail('Type the Message ID.');
  if (route === 'f2s_dlt') {
    f.sender = clip(b.sender, 20);
    if (!f.sender) fail('Type the DLT Sender ID.');
  }
  return f;
}
const viaFast2sms = (c, name, numbers) => fast2sms({ route: c.route, messageId: c.template, senderId: c.sender, text: fill(c.message, name), numbers });
const sendOne = (c, phone, name) => (c.route === 'meta' ? sendTemplate(phone, c, name) : viaFast2sms(c, name, [phone]));

/* ---------- reading a lead's public website for an email address ---------- */
const privateIp = (ip) => {
  if (net.isIPv4(ip)) { const [a, b] = ip.split('.').map(Number); return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224; }
  return !/^[23]/.test(ip); // only global unicast IPv6
};
async function page(url) {
  // redirects are followed by hand so that every hop is checked
  for (let hop = 0; hop < 4; hop++) {
    const u = new URL(url);
    if (!['http:', 'https:'].includes(u.protocol)) fail('Only web addresses can be checked.');
    const ips = await lookup(u.hostname, { all: true });
    if (ips.some((a) => privateIp(a.address))) fail('This website points to a private address.');
    const res = await fetch(u, { redirect: 'manual', headers: { Accept: 'text/html' }, signal: AbortSignal.timeout(12000) });
    const next = res.headers.get('location');
    if (res.status >= 300 && res.status < 400 && next) { url = new URL(next, u).toString(); continue; }
    if (!res.ok) fail('Website returned ' + res.status);
    return { html: (await res.text()).slice(0, 1_500_000), url: u.toString() };
  }
  fail('Too many redirects.');
}
async function findEmail(website) {
  const home = await page(website);
  const found = (html) => (html.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,24}/gi) || []).map((e) => e.toLowerCase()).filter((e) => !/\.(png|jpe?g|gif|webp|svg|css|js)$|example\.|sentry|wixpress|noreply|no-reply|@email\./.test(e));
  let all = found(home.html);
  const link = /href=["']([^"'#]*(?:contact|about)[^"'#]*)["']/i.exec(home.html);
  if (!all.length && link) all = found((await page(new URL(link[1], home.url).toString())).html);
  return all[0] || '';
}

/* ---------- outreach ---------- */
async function addLead(l) {
  const business = clip(l.business, 255);
  if (!business) return 0;
  const email = EMAIL.test(l.email || '') ? String(l.email).toLowerCase() : '';
  const phone = clip(l.phone, 40);
  const dedupe = (email || phone10(phone) || `${business}|${l.city || ''}`).toLowerCase().slice(0, 191);
  const r = await q('INSERT IGNORE INTO outreach_leads (business, city, category, phone, website, email, token, dedupe) VALUES (?,?,?,?,?,?,?,?)', [
    business, clip(l.city, 120), clip(l.category, 120), phone, clip(l.website, 512), email, crypto.randomBytes(16).toString('hex'), dedupe]);
  return r.affectedRows;
}

async function smtp() {
  const [host, port, user, pass, from, name, address] = await Promise.all(['SMTP_HOST', 'SMTP_PORT', 'SMTP_USER', 'SMTP_PASSWORD', 'FROM_EMAIL', 'FROM_NAME', 'BUSINESS_ADDRESS'].map(getKey));
  if (!host || !user || !pass || !from || !address) fail('Fill SMTP host, user, password, From email and postal address under API keys.');
  const p = Number(port) || 587;
  return { from: { name: name || 'My Homi Deco', address: from }, address, transport: nodemailer.createTransport({ host, port: p, secure: p === 465, auth: { user, pass }, connectionTimeout: 20000, socketTimeout: 30000 }) };
}

export async function unsubscribe(token) {
  if (!/^[a-f0-9]{32}$/.test(token || '')) return false;
  const [l] = await q('SELECT id, email FROM outreach_leads WHERE token=?', [token]);
  if (!l) return false;
  if (l.email) await q('INSERT IGNORE INTO suppressions (email) VALUES (?)', [l.email]);
  await q("UPDATE outreach_leads SET status='unsubscribed' WHERE id=?", [l.id]);
  return true;
}

export async function growthGet() {
  const s = await getSettings();
  return {
    whatsappReady: !!(s.waToken && s.waPhoneId),
    fast2sms: {
      keySet: !!(await getKey('FAST2SMS_API_KEY')),
      waMessageId: await getKey('FAST2SMS_WHATSAPP_MESSAGE_ID'),
      senderId: await getKey('FAST2SMS_SENDER_ID'),
      messageId: await getKey('FAST2SMS_MESSAGE_ID'),
    },
    campaigns: await q(`SELECT c.id, c.name, c.template, c.route, c.created_at AS createdAt, COUNT(r.id) AS total, COALESCE(SUM(r.status='sent'),0) AS sent,
      COALESCE(SUM(r.status='failed'),0) AS failed, COALESCE(SUM(r.status='queued'),0) AS queued, MAX(NULLIF(r.error,'')) AS error
      FROM campaigns c LEFT JOIN campaign_recipients r ON r.campaign_id=c.id GROUP BY c.id ORDER BY c.id DESC`),
    accounts: await q('SELECT id, name, username, repo_url AS repoUrl, automation, daily_limit AS dailyLimit FROM social_accounts ORDER BY name'),
    leads: await q('SELECT id, business, city, category, phone, website, email, subject, body, status, error, sent_at AS sentAt FROM outreach_leads ORDER BY id DESC LIMIT 1000'),
  };
}

export const growthActions = {
  async createCampaign(b) {
    const name = clip(b.name, 160);
    if (!name) fail('Give the campaign a name.');
    const f = await campaignFields(b);
    const list = (await audience(b.audience, b.numbers)).filter((r) => r.phone);
    if (!list.length) fail('No valid mobile numbers in this audience.');
    if (list.length > 5000) fail('At most 5000 numbers in one campaign.');
    const r = await q('INSERT INTO campaigns (name, template, lang, use_name, route, message, sender) VALUES (?,?,?,?,?,?,?)', [name, f.template, f.lang, f.use_name, f.route, f.message, f.sender]);
    for (const x of list) await q('INSERT IGNORE INTO campaign_recipients (campaign_id, phone, name) VALUES (?,?,?)', [r.insertId, x.phone, x.name]);
  },
  async testSend(b) {
    const phone = phone10(b.phone);
    if (!phone) fail('Type a 10-digit mobile number for the test.');
    const f = await campaignFields(b);
    try { await sendOne(f, phone, 'Test'); } catch (e) { fail('Not sent: ' + e.message); }
  },
  // the browser calls this again until nothing is queued
  async sendBatch(b) {
    const [c] = await q('SELECT * FROM campaigns WHERE id=?', [b.id]);
    if (!c) fail('Campaign not found.');
    await campaignFields({ ...c, useName: c.use_name }); // stops early when a key is missing
    // Fast2SMS takes many numbers in one request when everyone gets the same text
    const together = c.route !== 'meta' && !personalised(c.message);
    const batch = await q(`SELECT id, phone, name FROM campaign_recipients WHERE campaign_id=? AND status='queued' LIMIT ${together ? 100 : 10}`, [c.id]);
    const claimed = [];
    for (const r of batch) {
      // claim first, so two open tabs never message the same person twice
      const claim = await q("UPDATE campaign_recipients SET status='sending' WHERE id=? AND status='queued'", [r.id]);
      if (claim.affectedRows) claimed.push(r);
    }
    const groups = together ? (claimed.length ? [claimed] : []) : claimed.map((r) => [r]);
    for (const group of groups) {
      let error = '';
      try {
        if (together) await viaFast2sms(c, '', group.map((r) => r.phone));
        else await sendOne(c, group[0].phone, group[0].name);
      } catch (e) { error = clip(e.message, 500) || 'Failed'; }
      for (const r of group) await q('UPDATE campaign_recipients SET status=?, error=? WHERE id=?', [error ? 'failed' : 'sent', error, r.id]);
    }
    const [{ n }] = await q("SELECT COUNT(*) n FROM campaign_recipients WHERE campaign_id=? AND status='queued'", [c.id]);
    return { left: n };
  },
  async deleteCampaign(b) {
    await q('DELETE FROM campaign_recipients WHERE campaign_id=?', [b.id]);
    await q('DELETE FROM campaigns WHERE id=?', [b.id]);
  },

  async saveAccount(b) {
    const name = clip(b.name, 120);
    const username = clip(b.username, 64).replace(/^@/, '');
    const repo = clip(b.repoUrl, 512).replace(/\.git$|\/$/g, '');
    if (!name || !/^[A-Za-z0-9._]{1,30}$/.test(username)) fail('Give a name and a valid Instagram username.');
    if (repo && !/^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/.test(repo)) fail('Repo link must look like https://github.com/owner/repo.');
    const vals = [name, username, repo, b.automation ? 1 : 0, Math.min(3, Math.max(1, Number(b.dailyLimit) || 1))];
    if (b.id) await q('UPDATE social_accounts SET name=?, username=?, repo_url=?, automation=?, daily_limit=? WHERE id=?', [...vals, b.id]);
    else await q('INSERT INTO social_accounts (name, username, repo_url, automation, daily_limit) VALUES (?,?,?,?,?)', vals);
  },
  async deleteAccount(b) { await q('DELETE FROM social_accounts WHERE id=?', [b.id]); },

  async searchPlaces(b) {
    const key = await getKey('PLACES_API_KEY');
    if (!key) fail('Add the Places API key under API keys.');
    const category = clip(b.category, 120), city = clip(b.city, 120);
    if (!category || !city) fail('Type a business type and a city.');
    const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'places.displayName,places.nationalPhoneNumber,places.websiteUri' },
      body: JSON.stringify({ textQuery: `${category} in ${city}, India`, pageSize: 20 }),
      signal: AbortSignal.timeout(20000),
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) fail(d?.error?.message || 'Google Places error ' + res.status);
    let added = 0;
    for (const p of d.places || []) added += await addLead({ business: p.displayName?.text, city, category, phone: p.nationalPhoneNumber, website: p.websiteUri });
    return { added };
  },
  // one per line: business, email, phone, city, website
  async importLeads(b) {
    let added = 0;
    for (const line of String(b.text || '').split('\n').slice(0, 500)) {
      const [business, email, phone, city, website] = line.split(',').map((x) => x.trim());
      added += await addLead({ business, email, phone, city, website });
    }
    return { added };
  },
  async findEmail(b) {
    const [l] = await q('SELECT website FROM outreach_leads WHERE id=?', [b.id]);
    if (!l?.website) fail('This lead has no website.');
    const email = await findEmail(l.website);
    if (!email) fail('No email address found on the website.');
    await q('UPDATE outreach_leads SET email=? WHERE id=?', [email, b.id]);
  },
  async draft(b) {
    const [l] = await q('SELECT business, city, category, website FROM outreach_leads WHERE id=?', [b.id]);
    if (!l) fail('Lead not found.');
    const out = await aiJson('outreach email', 'You write short, honest B2B emails for My Homi Deco, which supplies decorative wall and ceiling mouldings to interior designers, builders and shops in India. Mention only facts given to you.',
      `Write an email under 140 words to ${l.business}, a ${l.category || 'business'} in ${l.city || 'India'}. Offer our catalogue. Return {"subject": string, "body": string}.`);
    if (!out.subject || !out.body) fail('The AI reply was empty. Try again.');
    await q('UPDATE outreach_leads SET subject=?, body=? WHERE id=?', [clip(out.subject, 255), String(out.body).slice(0, 5000), b.id]);
  },
  async saveLead(b) {
    const email = clip(b.email, 254).toLowerCase();
    if (email && !EMAIL.test(email)) fail('That email address is not valid.');
    await q('UPDATE outreach_leads SET email=?, subject=?, body=? WHERE id=?', [email, clip(b.subject, 255), String(b.body || '').slice(0, 5000), b.id]);
  },
  async sendEmail(b) {
    const [l] = await q('SELECT * FROM outreach_leads WHERE id=?', [b.id]);
    if (!l || !l.email || !l.subject || !l.body) fail('Add the email address, subject and message, then save.');
    if (l.status !== 'new' && l.status !== 'failed') fail('An email was already sent to this lead, or they unsubscribed.');
    if ((await q('SELECT 1 FROM suppressions WHERE email=?', [l.email])).length) fail('This address has unsubscribed.');
    const limit = Number(await getKey('OUTREACH_DAILY_LIMIT')) || 30;
    const [{ n }] = await q('SELECT COUNT(*) n FROM outreach_leads WHERE sent_at >= (NOW() - INTERVAL 1 DAY)');
    if (n >= limit) fail(`Daily limit of ${limit} emails reached.`);
    const m = await smtp();
    const claim = await q("UPDATE outreach_leads SET status='sending' WHERE id=? AND status IN ('new','failed')", [l.id]);
    if (!claim.affectedRows) fail('This email is already being sent.');
    const unsub = `${SITE_URL}/unsubscribe/${l.token}`;
    try {
      await m.transport.sendMail({
        from: m.from, to: l.email, subject: l.subject,
        text: `${l.body}\n\n—\n${m.address}\nUnsubscribe: ${unsub}`,
        headers: { 'List-Unsubscribe': `<${unsub}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
      });
      await q("UPDATE outreach_leads SET status='sent', sent_at=NOW(), error='' WHERE id=?", [l.id]);
    } catch (e) {
      await q("UPDATE outreach_leads SET status='failed', error=? WHERE id=?", [clip(e.message, 500), l.id]);
      fail('Not sent: ' + e.message);
    }
  },
  async deleteLead(b) { await q('DELETE FROM outreach_leads WHERE id=?', [b.id]); },
};
