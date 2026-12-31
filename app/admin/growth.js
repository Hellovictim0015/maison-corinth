'use client';
import { useState } from 'react';
import { call, when } from './ui';
import { Guide } from './keyguide';
import { useSection, Frame, Field, Select, Table, Drawer } from './kit';

const URL_ = '/api/admin/growth';

const ROUTES = { f2s_wa: 'Fast2SMS WhatsApp', f2s_dlt: 'Fast2SMS SMS (DLT)', f2s_q: 'Fast2SMS quick SMS', meta: 'Meta WhatsApp' };

// API key and message IDs, saved from this page. They also appear under API keys.
function Fast2smsSetup({ s }) {
  const [values, setValues] = useState({});
  const [err, setErr] = useState('');
  const f = s.data.fast2sms;
  const field = (key, label, saved, extra = {}) => <Field label={label} value={values[key] ?? saved} onChange={(v) => setValues({ ...values, [key]: v })} {...extra} />;
  const save = async () => {
    setErr('');
    try { await call('/api/admin/keys', 'POST', { action: 'saveKeys', values }); setValues({}); await s.load(); } catch (e) { setErr(e.message); }
  };
  return (
    <div className="card stackc" style={{ marginBottom: 16 }}>
      <div className="cardhead"><h3>Fast2SMS setup</h3><span className={'pill ' + (f.keySet ? 'delivered' : 'new')}>{f.keySet ? 'API key saved' : 'No API key'}</span></div>
      <Guide group="Fast2SMS" />
      {field('FAST2SMS_API_KEY', 'API key', '', { type: 'password', autoComplete: 'new-password', placeholder: f.keySet ? 'Saved. Type to replace.' : '' })}
      {field('FAST2SMS_WHATSAPP_MESSAGE_ID', 'WhatsApp Message ID', f.waMessageId, { hint: 'WhatsApp needs only the API key and this ID.' })}
      <details>
        <summary>SMS (DLT) settings, not needed for WhatsApp</summary>
        <div className="grid2" style={{ marginTop: 12 }}>
          {field('FAST2SMS_SENDER_ID', 'DLT Sender ID', f.senderId)}
          {field('FAST2SMS_MESSAGE_ID', 'DLT SMS Message ID', f.messageId)}
        </div>
      </details>
      {err && <div className="err">{err}</div>}
      <button className="btn" disabled={!Object.keys(values).length} onClick={save}>Save setup</button>
    </div>
  );
}

export function Marketing() {
  const s = useSection(URL_);
  const [c, setC] = useState({ name: '', route: 'f2s_wa', lang: 'en', audience: 'customers', numbers: '', useName: false, message: '', testPhone: '' });
  const [sending, setSending] = useState(0);
  const set = (k) => (v) => setC((x) => ({ ...x, [k]: v }));
  const f = s.data?.fast2sms || {};
  // the saved IDs are used until something else is typed for this campaign
  const template = c.template ?? (c.route === 'f2s_wa' ? f.waMessageId : c.route === 'f2s_dlt' ? f.messageId : '') ?? '';
  const sender = c.sender ?? f.senderId ?? '';
  const form = { ...c, template, sender };
  const send = async (row) => {
    if (!confirm(`Send "${row.name}" by ${ROUTES[row.route]} to ${row.queued} number(s)? This costs money and cannot be undone.`)) return;
    setSending(row.id);
    let r;
    do { r = await s.act('sendBatch', { id: row.id, name: row.name }, ''); } while (r && r.left > 0);
    setSending(0);
  };
  return (
    <Frame title="Marketing" hint="WhatsApp and SMS campaigns through Fast2SMS, or WhatsApp through your Meta account." s={s}>
      {s.data && <Fast2smsSetup s={s} />}
      <div className="card stackc" style={{ marginBottom: 16 }}>
        <h3>New campaign</h3>
        <div className="grid2">
          <Field label="Campaign name" value={c.name} onChange={set('name')} />
          <Select label="Send by" value={c.route} onChange={(v) => setC((x) => ({ ...x, route: v, template: undefined }))} options={Object.entries(ROUTES)} />
        </div>
        {c.route === 'meta' && <>
          {s.data && !s.data.whatsappReady && <div className="notice">Add the WhatsApp phone number ID and access token under Settings.</div>}
          <div className="grid2"><Field label="Approved template name" value={template} onChange={set('template')} /><Field label="Language code" value={c.lang} onChange={set('lang')} /></div>
          <label className="row"><input type="checkbox" checked={c.useName} onChange={(e) => set('useName')(e.target.checked)} /> The template has one variable {'{{1}}'} for the customer's name</label>
        </>}
        {(c.route === 'f2s_wa' || c.route === 'f2s_dlt') && <>
          <div className="grid2">
            <Field label="Message ID" value={template} onChange={set('template')} />
            {c.route === 'f2s_dlt' && <Field label="DLT Sender ID" value={sender} onChange={set('sender')} />}
          </div>
          <Field label="Template values, separated by |" value={c.message} onChange={set('message')} placeholder="{name}|20% off" hint="Leave empty if the template has no variables. {name} becomes the customer's name." />
        </>}
        {c.route === 'f2s_q' && <Field label="Message" rows={3} value={c.message} onChange={set('message')} hint="{name} becomes the customer's name." />}
        <Select label="Send to" value={c.audience} onChange={set('audience')} options={[['customers', 'All customers'], ['enquiries', 'People who sent an enquiry'], ['pasted', 'Numbers I paste']]} />
        {c.audience === 'pasted' && <Field label="One per line: mobile, name" rows={4} value={c.numbers} onChange={set('numbers')} />}
        <div className="row">
          <input type="text" style={{ maxWidth: 220 }} placeholder="Test mobile number" value={c.testPhone} onChange={(e) => set('testPhone')(e.target.value)} />
          <button className="btn ghost" disabled={!!s.busy} onClick={() => s.act('testSend', { ...form, phone: c.testPhone }, 'Test sent')}>Send test</button>
        </div>
        <p className="muted small" style={{ margin: 0 }}>Message only people who agreed to hear from you. Every message is charged.</p>
        <button className="btn" disabled={!!s.busy} onClick={async () => (await s.act('createCampaign', form, 'Campaign saved, not sent yet')) && set('name')('')}>Save campaign</button>
      </div>
      <Table head={['Campaign', 'Numbers', 'Sent', 'Failed', 'Waiting', '']} empty="No campaigns yet." rows={(s.data?.campaigns || []).map((r) => <tr key={r.id}>
        <td><b>{r.name}</b><div className="muted small">{ROUTES[r.route]} · {r.template} · {when(r.createdAt)}</div>{r.error && <div className="err small">{r.error}</div>}</td><td>{r.total}</td><td>{r.sent}</td><td>{r.failed}</td><td>{r.queued}</td>
        <td><div className="row" style={{ justifyContent: 'flex-end' }}>
          {Number(r.queued) > 0 && <button className="btn sm" disabled={!!sending} onClick={() => send(r)}>{sending === r.id ? 'Sending…' : 'Send'}</button>}
          <button className="btn danger sm" disabled={!!sending} onClick={() => confirm(`Delete "${r.name}"?`) && s.act('deleteCampaign', { id: r.id, name: r.name })}>Delete</button>
        </div></td>
      </tr>)} />
    </Frame>
  );
}

const blankAccount = { name: '', username: '', repoUrl: '', automation: false, dailyLimit: 1 };

export function Social() {
  const s = useSection(URL_);
  const [a, setA] = useState(blankAccount);
  const set = (k) => (v) => setA((x) => ({ ...x, [k]: v }));
  return (
    <Frame title="Social Planner" hint="Your Instagram accounts and how often each should post. Nothing is posted from here." s={s}>
      <div className="card stackc" style={{ marginBottom: 16 }}>
        <div className="grid3"><Field label="Label" value={a.name} onChange={set('name')} /><Field label="Instagram username" value={a.username} onChange={set('username')} /><Field label="GitHub repo with videos (optional)" value={a.repoUrl} onChange={set('repoUrl')} /></div>
        <Select label="Posts per day" value={a.dailyLimit} onChange={set('dailyLimit')} options={[[1, '1'], [2, '2'], [3, '3']]} />
        <label className="row"><input type="checkbox" checked={!!a.automation} onChange={(e) => set('automation')(e.target.checked)} /> Marked for automation</label>
        <div className="row"><button className="btn" onClick={async () => (await s.act('saveAccount', a, 'Saved')) && setA(blankAccount)}>{a.id ? 'Save changes' : 'Add account'}</button>{a.id && <button className="btn ghost" onClick={() => setA(blankAccount)}>Cancel</button>}</div>
      </div>
      <Table head={['Account', 'Instagram', 'Per day', 'Automation', '']} empty="No accounts yet." rows={(s.data?.accounts || []).map((x) => <tr key={x.id}>
        <td><b>{x.name}</b></td><td><a href={'https://instagram.com/' + x.username} target="_blank" rel="noreferrer">@{x.username}</a></td><td>{x.dailyLimit}</td><td>{x.automation ? 'On' : 'Off'}</td>
        <td><div className="row" style={{ justifyContent: 'flex-end' }}><button className="btn ghost sm" onClick={() => setA({ ...x, automation: !!x.automation })}>Edit</button><button className="btn danger sm" onClick={() => confirm(`Delete ${x.name}?`) && s.act('deleteAccount', { id: x.id, name: x.name })}>Delete</button></div></td>
      </tr>)} />
    </Frame>
  );
}

export function Outreach() {
  const s = useSection(URL_);
  const [find, setFind] = useState({ category: 'interior designer', city: '' });
  const [text, setText] = useState('');
  const [open, setOpen] = useState(null);
  const set = (k) => (v) => setOpen((x) => ({ ...x, [k]: v }));
  const refresh = (id) => fetch(URL_).then((r) => r.json()).then((d) => setOpen(d.leads.find((l) => l.id === id) || null));
  const step = async (action, done) => (await s.act(action, open, done)) && refresh(open.id);
  return (
    <Frame title="Lead Outreach" hint="Find businesses, write them an email and send it one at a time." s={s}>
      <div className="cols">
        <div className="card stackc"><h3>Search Google</h3>
          <Field label="Business type" value={find.category} onChange={(v) => setFind({ ...find, category: v })} />
          <Field label="City" value={find.city} onChange={(v) => setFind({ ...find, city: v })} />
          <button className="btn" disabled={!!s.busy} onClick={async () => { const r = await s.act('searchPlaces', find, ''); if (r) alert(r.added + ' new lead(s) added'); }}>Search</button>
        </div>
        <div className="card stackc"><h3>Add your own list</h3>
          <Field label="One per line: business, email, phone, city, website" rows={5} value={text} onChange={setText} />
          <button className="btn ghost" onClick={async () => { const r = await s.act('importLeads', { text }, ''); if (r) { setText(''); alert(r.added + ' new lead(s) added'); } }}>Import</button>
        </div>
      </div>
      <Table head={['Business', 'City', 'Email', 'Status']} empty="No leads yet." rows={(s.data?.leads || []).map((l) => <tr key={l.id} className="click" onClick={() => setOpen(l)}>
        <td><b>{l.business}</b><div className="muted small">{l.category} {l.phone}</div></td><td>{l.city}</td><td>{l.email || '—'}</td><td><span className={'pill ' + (l.status === 'sent' ? 'delivered' : l.status === 'new' ? 'new' : 'cancelled')}>{l.status}</span></td>
      </tr>)} />
      {open && <Drawer title={open.business} onClose={() => setOpen(null)}>
        <div className="sect"><div className="stack">
          {open.website && <a href={/^https?:\/\//i.test(open.website) ? open.website : 'https://' + open.website} target="_blank" rel="noreferrer">{open.website}</a>}
          <div className="row"><div style={{ flex: 1 }}><Field label="Email" value={open.email} onChange={set('email')} /></div>{open.website && <button className="btn ghost sm" disabled={!!s.busy} onClick={() => step('findEmail', 'Email found')}>Find on website</button>}</div>
          <Field label="Subject" value={open.subject} onChange={set('subject')} />
          <Field label="Message" rows={10} value={open.body} onChange={set('body')} />
          {open.error && <div className="err">{open.error}</div>}
          {open.sentAt && <p className="muted">Sent {when(open.sentAt)}</p>}
        </div></div>
        {s.err && <div className="err">{s.err}</div>}
        <div className="row">
          <button className="btn ghost" disabled={!!s.busy} onClick={async () => (await s.act('saveLead', open, '')) && step('draft', 'Draft written')}>Write with AI</button>
          <button className="btn ghost" onClick={() => step('saveLead', 'Saved')}>Save</button>
          {(open.status === 'new' || open.status === 'failed') && <button className="btn" disabled={!!s.busy} onClick={async () => confirm(`Send this email to ${open.email}?`) && (await s.act('saveLead', open, '')) && step('sendEmail', 'Sent')}>Send email</button>}
          <button className="btn danger" onClick={async () => confirm('Delete this lead permanently?') && (await s.act('deleteLead', { id: open.id })) && setOpen(null)}>Delete</button>
        </div>
      </Drawer>}
    </Frame>
  );
}
