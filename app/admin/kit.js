'use client';
// Small building blocks shared by the CRM, SEO, content and marketing sections.
import { useEffect, useState } from 'react';
import { call, useToast } from './ui';

export function useSection(url) {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [toast, say] = useToast();
  const load = () => call(url).then(setData).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);
  // returns the response, or null when it failed (the message is shown on the page)
  const act = async (action, body = {}, done = 'Done') => {
    setBusy(action); setErr('');
    try {
      const r = await call(url, 'POST', { ...body, action });
      await load();
      if (done) say(done);
      return r;
    } catch (e) { setErr(e.message); window.scrollTo(0, 0); return null; } finally { setBusy(''); }
  };
  return { data, busy, err, act, toast, load };
}

export function Frame({ title, hint, s, right, children }) {
  return (
    <>
      <div className="top"><div><h1>{title}</h1>{hint && <p className="hint">{hint}</p>}</div>{right}</div>
      {s.err && <div className="notice">{s.err}</div>}
      {s.data ? children : <p className="muted">{s.err ? '' : 'Loading…'}</p>}
      {s.toast}
    </>
  );
}

export const Field = ({ label, hint, value, onChange, type = 'text', rows, ...rest }) => (
  <div className="field">
    <label>{label}</label>
    {rows ? <textarea rows={rows} value={value || ''} onChange={(e) => onChange(e.target.value)} {...rest} />
      : <input type={type} value={value || ''} onChange={(e) => onChange(e.target.value)} {...rest} />}
    {hint && <small>{hint}</small>}
  </div>
);
export const Select = ({ label, value, onChange, options }) => (
  <div className="field"><label>{label}</label><select value={value ?? ''} onChange={(e) => onChange(e.target.value)}>{options.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
);
export const Table = ({ head, empty, rows }) => (
  <div className="tw"><table><thead><tr>{head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
    <tbody>{rows.length ? rows : <tr><td colSpan={head.length} className="muted">{empty}</td></tr>}</tbody></table></div>
);
export const Drawer = ({ title, onClose, children }) => (
  <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
    <div className="panel" style={{ width: 680 }}><h2>{title}</h2>{children}</div>
  </div>
);
export const Tabs = ({ tabs, value, onChange }) => (
  <div className="chips">{tabs.map(([k, l]) => <button key={k} className={'chip' + (value === k ? ' on' : '')} onClick={() => onChange(k)}>{l}</button>)}</div>
);
