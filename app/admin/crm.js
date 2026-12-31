'use client';
import { useState } from 'react';
import { when } from './ui';
import { useSection, Frame, Field, Select, Table, Drawer } from './kit';

const LS = { new: 'New', call_done: 'Call done', follow_up: 'Follow up', converted: 'Converted', cancelled: 'Cancelled' };

export function LeadAssign() {
  const s = useSection('/api/admin/leads');
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [to, setTo] = useState('');
  const [open, setOpen] = useState(null);
  const [note, setNote] = useState('');
  const [status, setStatus] = useState('new');
  const members = s.data?.members || [];
  const people = [['', 'Not assigned'], ...members.map((m) => [m.id, m.name])];
  const link = (m) => `${window.location.origin}/team/${m.token}`;
  const lead = s.data?.leads.find((l) => l.id === open);
  return (
    <Frame title="Lead Assign" hint="Give leads to your team. Each person has a private link that shows only their own leads." s={s}>
      <div className="cols">
        <div className="card stackc">
          <h3>Team members</h3>
          <div className="row"><input type="text" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} style={{ flex: 1 }} /><button className="btn sm" onClick={async () => (await s.act('addMember', { name })) && setName('')}>Add</button></div>
          {members.map((m) => <div className="rank" key={m.id}>
            <span><b>{m.name}</b> <span className="muted small">{m.total} leads, {m.converted} converted{m.active ? '' : ' · off'}</span></span>
            <span className="row">
              <button className="btn ghost sm" onClick={() => navigator.clipboard.writeText(link(m)).then(() => alert('Link copied'), () => prompt('Copy this link', link(m)))}>Copy link</button>
              <button className="btn ghost sm" onClick={() => confirm('The old link will stop working. Continue?') && s.act('newLink', { id: m.id }, 'New link made')}>New link</button>
              <button className="btn ghost sm" onClick={() => s.act('toggleMember', { id: m.id })}>{m.active ? 'Turn off' : 'Turn on'}</button>
              <button className="btn danger sm" onClick={() => confirm(`Remove ${m.name}? Their leads stay, unassigned.`) && s.act('deleteMember', { id: m.id })}>×</button>
            </span>
          </div>)}
        </div>
        <div className="card stackc">
          <h3>Add leads</h3>
          <Field label="One per line: name, phone, city, requirement" rows={5} value={text} onChange={setText} />
          <Select label="Assign to" value={to} onChange={setTo} options={people} />
          <button className="btn" disabled={!!s.busy} onClick={async () => (await s.act('addLeads', { text, assignedTo: to }, 'Leads added')) && setText('')}>Save leads</button>
        </div>
      </div>
      <Table head={['Lead', 'Phone', 'Assigned to', 'Status', 'Added']} empty="No leads yet." rows={(s.data?.leads || []).map((l) => (
        <tr key={l.id} className="click" onClick={() => { setOpen(l.id); setStatus(l.status); setNote(''); }}>
          <td><b>{l.name}</b><div className="muted small">{l.city} {l.requirement}</div></td><td>{l.phone}</td><td>{l.member || '—'}</td><td><span className={'pill ' + l.status}>{LS[l.status]}</span></td><td>{when(l.createdAt)}</td>
        </tr>))} />
      {lead && <Drawer title={lead.name} onClose={() => setOpen(null)}>
        <div className="sect"><div className="stack">
          <p style={{ margin: 0 }}>{lead.phone} · {lead.city}<br />{lead.requirement}</p>
          <Select label="Assigned to" value={lead.assignedTo || ''} onChange={(v) => s.act('assign', { id: lead.id, assignedTo: v })} options={people} />
          <Select label="Status" value={status} onChange={setStatus} options={Object.entries(LS)} />
          <Field label="Note" rows={3} value={note} onChange={setNote} />
        </div></div>
        {lead.notes.map((n, i) => <div className="rank" key={i}><span>{n.actor}: {n.note || LS[n.status]}</span><span className="muted small">{when(n.createdAt)}</span></div>)}
        <div className="row" style={{ marginTop: 14 }}>
          <button className="btn" onClick={async () => (await s.act('updateLead', { id: lead.id, status, note }, 'Saved')) && setNote('')}>Save</button>
          <button className="btn ghost" onClick={() => setOpen(null)}>Close</button>
          <button className="btn danger" onClick={async () => confirm('Delete this lead permanently?') && (await s.act('deleteLead', { id: lead.id })) && setOpen(null)}>Delete</button>
        </div>
      </Drawer>}
    </Frame>
  );
}

export function Vault() {
  const s = useSection('/api/admin/vault');
  const [client, setClient] = useState('');
  const [edit, setEdit] = useState(null);
  const [shown, setShown] = useState(null);
  const clients = s.data?.clients || [];
  const set = (k) => (v) => setEdit((e) => ({ ...e, [k]: v }));
  const soon = (d) => d && new Date(d) - Date.now() < 30 * 86400000;
  return (
    <Frame title="Client Vault" hint="Client logins. Passwords and notes are stored encrypted." s={s}
      right={<button className="btn" disabled={!clients.length || !!s.data?.problem} onClick={() => setEdit({ clientId: clients[0].id, title: '', url: '', username: '', password: '', notes: '', expiresOn: '' })}>+ Add login</button>}>
      {s.data?.problem && <div className="notice">{s.data.problem}</div>}
      <div className="row" style={{ marginBottom: 16 }}>
        <input type="text" placeholder="New client name" value={client} onChange={(e) => setClient(e.target.value)} style={{ maxWidth: 280 }} />
        <button className="btn ghost" onClick={async () => (await s.act('addClient', { name: client }, 'Client added')) && setClient('')}>Add client</button>
      </div>
      {clients.map((c) => {
        const list = s.data.entries.filter((e) => e.clientId === c.id);
        return <div key={c.id} style={{ marginBottom: 22 }}>
          <div className="cardhead"><h3>{c.name}</h3><button className="btn danger sm" onClick={() => confirm(`Delete ${c.name} and all ${list.length} login(s) permanently?`) && s.act('deleteClient', { id: c.id })}>Delete client</button></div>
          <Table head={['Login', 'Username', 'Renewal', '']} empty="No logins saved." rows={list.map((e) => <tr key={e.id}>
            <td><b>{e.title}</b>{e.url && <div className="small"><a href={e.url} target="_blank" rel="noreferrer">{e.url}</a></div>}</td><td>{e.username}</td>
            <td>{e.expiresOn ? <span className={soon(e.expiresOn) ? 'pill new' : ''}>{e.expiresOn}</span> : '—'}</td>
            <td><div className="row" style={{ justifyContent: 'flex-end' }}>
              {(e.hasPassword || e.hasNotes) && <button className="btn ghost sm" onClick={async () => { const r = await s.act('reveal', { id: e.id, title: e.title }, ''); if (r) setShown({ ...r, title: e.title }); }}>Show</button>}
              <button className="btn ghost sm" onClick={() => setEdit({ ...e, password: '', notes: '' })}>Edit</button>
              <button className="btn danger sm" onClick={() => confirm(`Delete "${e.title}" permanently?`) && s.act('deleteEntry', { id: e.id })}>Delete</button>
            </div></td>
          </tr>)} />
        </div>;
      })}
      {shown && <Drawer title={shown.title} onClose={() => setShown(null)}>
        <div className="sect"><dl className="kv"><dt>Password</dt><dd><code>{shown.password || '—'}</code></dd><dt>Notes</dt><dd style={{ whiteSpace: 'pre-wrap' }}>{shown.notes || '—'}</dd></dl></div>
        <div className="row"><button className="btn" onClick={() => navigator.clipboard.writeText(shown.password)}>Copy password</button><button className="btn ghost" onClick={() => setShown(null)}>Hide</button></div>
      </Drawer>}
      {edit && <Drawer title={edit.id ? 'Edit login' : 'Add login'} onClose={() => setEdit(null)}>
        <div className="sect"><div className="stack">
          <Select label="Client" value={edit.clientId} onChange={set('clientId')} options={clients.map((c) => [c.id, c.name])} />
          <Field label="Title" value={edit.title} onChange={set('title')} placeholder="Hosting, domain, website admin…" />
          <Field label="Login link" value={edit.url} onChange={set('url')} />
          <Field label="Username" value={edit.username} onChange={set('username')} autoComplete="off" />
          <Field label="Password" type="password" value={edit.password} onChange={set('password')} autoComplete="new-password" hint={edit.id ? 'Blank keeps the saved one.' : ''} />
          <Field label="Notes" rows={3} value={edit.notes} onChange={set('notes')} />
          <Field label="Renewal date" type="date" value={edit.expiresOn} onChange={set('expiresOn')} />
        </div></div>
        <div className="row"><button className="btn" onClick={async () => (await s.act('saveEntry', edit, 'Saved')) && setEdit(null)}>Save</button><button className="btn ghost" onClick={() => setEdit(null)}>Cancel</button></div>
        {s.err && <div className="err">{s.err}</div>}
      </Drawer>}
    </Frame>
  );
}
