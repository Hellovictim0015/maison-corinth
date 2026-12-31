// Lead Assign (with a private link per team member) and Client Vault.
import crypto from 'crypto';
import { q } from './db';
import { fail, clip, seal, open } from './kit';

export const LEAD_STATUS = ['new', 'call_done', 'follow_up', 'converted', 'cancelled'];
const newToken = () => crypto.randomBytes(32).toString('base64url');

export async function leadData(memberId = null) {
  const leads = await q(
    `SELECT l.id, l.name, l.phone, l.city, l.requirement, l.assigned_to AS assignedTo, m.name AS member, l.status, l.created_at AS createdAt
     FROM sales_leads l LEFT JOIN team_members m ON m.id = l.assigned_to ${memberId ? 'WHERE l.assigned_to = ?' : ''} ORDER BY l.id DESC LIMIT 1000`,
    memberId ? [memberId] : [],
  );
  const notes = leads.length ? await q('SELECT lead_id AS leadId, status, note, actor, created_at AS createdAt FROM lead_notes WHERE lead_id IN (?) ORDER BY id DESC', [leads.map((l) => l.id)]) : [];
  return leads.map((l) => ({ ...l, notes: notes.filter((n) => n.leadId === l.id) }));
}

export async function updateLead(id, { status, note }, actor, memberId = null) {
  const [l] = await q('SELECT status, assigned_to FROM sales_leads WHERE id=?', [id]);
  if (!l || (memberId && l.assigned_to !== memberId)) fail('Lead not found.');
  const next = LEAD_STATUS.includes(status) ? status : l.status;
  const text = clip(note, 2000);
  if (next === l.status && !text) return;
  await q('UPDATE sales_leads SET status=? WHERE id=?', [next, id]);
  await q('INSERT INTO lead_notes (lead_id, status, note, actor) VALUES (?,?,?,?)', [id, next, text, actor]);
}

export async function memberByToken(token) {
  if (!/^[\w-]{43}$/.test(token || '')) return null;
  const [m] = await q('SELECT id, name FROM team_members WHERE token=? AND active=1', [token]);
  return m || null;
}

export const leadActions = {
  async addMember(b) {
    const name = clip(b.name, 120);
    if (!name) fail('Enter a name.');
    await q('INSERT INTO team_members (name, phone, token) VALUES (?,?,?)', [name, clip(b.phone, 20), newToken()]);
  },
  async toggleMember(b) { await q('UPDATE team_members SET active = 1 - active WHERE id=?', [b.id]); },
  async newLink(b) { await q('UPDATE team_members SET token=? WHERE id=?', [newToken(), b.id]); },
  async deleteMember(b) {
    await q('UPDATE sales_leads SET assigned_to=NULL WHERE assigned_to=?', [b.id]);
    await q('DELETE FROM team_members WHERE id=?', [b.id]);
  },
  // one lead per line: name, phone, city, requirement
  async addLeads(b) {
    const lines = String(b.text || '').split('\n').map((x) => x.trim()).filter(Boolean);
    if (!lines.length) fail('Write at least one line.');
    if (lines.length > 100) fail('Add at most 100 leads at a time.');
    for (const line of lines) {
      const [name, phone = '', city = '', ...rest] = line.split(',').map((x) => x.trim());
      await q('INSERT INTO sales_leads (name, phone, city, requirement, assigned_to) VALUES (?,?,?,?,?)', [clip(name, 255), clip(phone, 20), clip(city, 120), clip(rest.join(', '), 1000), b.assignedTo || null]);
    }
    return { added: lines.length };
  },
  async assign(b) { await q('UPDATE sales_leads SET assigned_to=? WHERE id=?', [b.assignedTo || null, b.id]); },
  async updateLead(b) { await updateLead(b.id, b, 'Admin'); },
  async deleteLead(b) {
    await q('DELETE FROM lead_notes WHERE lead_id=?', [b.id]);
    await q('DELETE FROM sales_leads WHERE id=?', [b.id]);
  },
};
export async function leadsGet() {
  const members = await q(`SELECT m.id, m.name, m.phone, m.token, m.active, COUNT(l.id) AS total, COALESCE(SUM(l.status='converted'),0) AS converted
    FROM team_members m LEFT JOIN sales_leads l ON l.assigned_to=m.id GROUP BY m.id ORDER BY m.name`);
  return { members, leads: await leadData() };
}

/* ---------- client vault ---------- */
// VAULT_KEY lives only in the server env file. Losing it means losing every saved password.
export const vaultProblem = () => ((process.env.VAULT_KEY || '').length >= 32 ? '' : 'Set VAULT_KEY (at least 32 characters) in .env and restart.');
const vkey = () => { const p = vaultProblem(); if (p) fail(p); return process.env.VAULT_KEY; };

export async function vaultGet() {
  const clients = await q('SELECT id, name, contact FROM vault_clients ORDER BY name');
  const entries = await q(`SELECT id, client_id AS clientId, title, url, username, COALESCE(password_enc,'') <> '' AS hasPassword, COALESCE(notes_enc,'') <> '' AS hasNotes,
    DATE_FORMAT(expires_on,'%Y-%m-%d') AS expiresOn FROM vault_entries ORDER BY title`);
  return { problem: vaultProblem(), clients, entries };
}

export const vaultActions = {
  async addClient(b) {
    const name = clip(b.name, 191);
    if (!name) fail('Enter the client name.');
    const [dup] = await q('SELECT id FROM vault_clients WHERE name=?', [name]);
    if (dup) fail('This client is already added.');
    await q('INSERT INTO vault_clients (name, contact) VALUES (?,?)', [name, clip(b.contact, 255)]);
  },
  async deleteClient(b) {
    await q('DELETE FROM vault_entries WHERE client_id=?', [b.id]);
    await q('DELETE FROM vault_clients WHERE id=?', [b.id]);
  },
  async saveEntry(b) {
    const title = clip(b.title, 255);
    if (!title || !b.clientId) fail('Pick a client and give the login a title.');
    let url = clip(b.url, 1024);
    if (url && !/^https?:\/\//i.test(url)) url = 'https://' + url.replace(/^[a-z][\w+.-]*:/i, '');
    const expires = /^\d{4}-\d{2}-\d{2}$/.test(b.expiresOn || '') ? b.expiresOn : null;
    const key = vkey();
    const base = [b.clientId, title, url, clip(b.username, 255), expires];
    if (b.id) {
      await q('UPDATE vault_entries SET client_id=?, title=?, url=?, username=?, expires_on=? WHERE id=?', [...base, b.id]);
      // blank keeps what is already saved
      if (b.password) await q('UPDATE vault_entries SET password_enc=? WHERE id=?', [seal(b.password, key), b.id]);
      if (b.notes) await q('UPDATE vault_entries SET notes_enc=? WHERE id=?', [seal(b.notes, key), b.id]);
    } else {
      await q('INSERT INTO vault_entries (client_id, title, url, username, expires_on, password_enc, notes_enc) VALUES (?,?,?,?,?,?,?)', [...base, seal(b.password, key), seal(b.notes, key)]);
    }
  },
  async reveal(b) {
    const [e] = await q('SELECT password_enc, notes_enc FROM vault_entries WHERE id=?', [b.id]);
    if (!e) fail('Entry not found.');
    try { return { password: open(e.password_enc, vkey()), notes: open(e.notes_enc, vkey()) }; }
    catch { fail('Cannot decrypt: VAULT_KEY is not the one this was saved with.'); }
  },
  async deleteEntry(b) { await q('DELETE FROM vault_entries WHERE id=?', [b.id]); },
};
