'use client';
import { useEffect, useState } from 'react';

const STATUS = { new: 'New', call_done: 'Call done', follow_up: 'Follow up', converted: 'Converted', cancelled: 'Cancelled' };

export default function TeamLeads({ token }) {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const load = () => fetch('/api/team/' + token).then(async (r) => { const j = await r.json(); r.ok ? setData(j) : setErr(j.error); }).catch(() => setErr('Could not load.'));
  useEffect(() => { load(); }, []);
  const save = async (e, id) => {
    e.preventDefault();
    const form = e.currentTarget;
    const r = await fetch('/api/team/' + token, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status: form.status.value, note: form.note.value }) });
    if (r.ok) { form.note.value = ''; setErr(''); load(); } else setErr((await r.json()).error);
  };
  if (!data) return <p>{err || 'Loading…'}</p>;
  return (
    <>
      <h1>{data.name}, your leads</h1>
      {err && <p>{err}</p>}
      {data.leads.map((l) => (
        <form key={l.id} className="xcard" onSubmit={(e) => save(e, l.id)}>
          <h3>{l.name}</h3>
          <p className="muted">{l.city} {l.requirement}</p>
          {l.phone && <p><a href={'tel:' + l.phone}>{l.phone}</a> · <a href={'https://wa.me/91' + l.phone.replace(/\D/g, '').slice(-10)} target="_blank" rel="noreferrer">WhatsApp</a></p>}
          <select name="status" defaultValue={l.status}>{Object.entries(STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <textarea name="note" rows="2" placeholder="What did the client say?" />
          <button className="xbtn">Save</button>
          {l.notes.map((n, i) => <p key={i} className="muted">{n.actor}: {STATUS[n.status]} {n.note}</p>)}
        </form>
      ))}
      {!data.leads.length && <p>No leads yet.</p>}
    </>
  );
}
