'use client';
import { useState } from 'react';
import { useSection, Frame, Field, Table, Drawer, Tabs } from './kit';

const Count = ({ text, max }) => <span style={(text || '').length > max ? { color: '#fcd34d' } : null}>{(text || '').length} characters. Google shows about {max}.</span>;

export default function AllPages({ go }) {
  const s = useSection('/api/admin/page-seo');
  const [find, setFind] = useState('');
  const [type, setType] = useState('all');
  const [edit, setEdit] = useState(null);
  const [progress, setProgress] = useState('');
  const pages = s.data?.pages || [];
  const set = (k) => (v) => setEdit((e) => ({ ...e, [k]: v }));
  const f = find.trim().toLowerCase();
  const rows = pages.filter((r) => (type === 'all' || (type === 'noseo' ? !r.seo : r.type === type)) && (!f || (r.title + r.path).toLowerCase().includes(f)));
  const pending = pages.filter((p) => p.live && !p.seo);
  const autoAll = async () => {
    if (!confirm(`Write and save SEO with AI for ${pending.length} page(s)? Each page is one paid AI request.`)) return;
    for (let i = 0; i < pending.length; i++) {
      setProgress(`${i + 1} / ${pending.length}`);
      if (!(await s.act('auto', { path: pending[i].path }, ''))) break;
    }
    setProgress('');
  };
  return (
    <Frame title="All Pages" hint="The title and description Google shows for each page. Write them yourself or let AI do it." s={s}
      right={<button className="btn" disabled={!!progress || !pending.length || !s.data?.aiReady} onClick={autoAll}>{progress ? `Writing ${progress}…` : `AI: fill missing (${pending.length})`}</button>}>
      {s.data && !s.data.aiReady && <div className="notice">Add an OpenAI or Claude API key under API keys to use the AI buttons.</div>}
      <input className="search" type="text" placeholder="Search title or address" value={find} onChange={(e) => setFind(e.target.value)} />
      <Tabs tabs={[['all', 'All'], ['Site page', 'Site pages'], ['Product', 'Products'], ['Blog', 'Blogs'], ['Location', 'Locations'], ['noseo', 'No SEO yet']]} value={type} onChange={setType} />
      <Table head={['Page', 'Type', 'SEO title and description', '']} empty="No pages match." rows={rows.map((r) => <tr key={r.path}>
        <td><b>{r.title}</b><div className="muted small">{r.path}{r.live ? '' : ' · hidden'}</div>
          {r.missing?.length > 0 && <button className="linkish small" onClick={() => go('products')}>Missing: {r.missing.join(', ')}</button>}</td>
        <td>{r.type}</td>
        <td style={{ maxWidth: 420 }}>{r.seo ? <><b>{r.seo.title || r.auto.title}</b><div className="muted small">{r.seo.description || r.auto.description}</div></> : <span className="muted">Automatic</span>}</td>
        <td><div className="row" style={{ justifyContent: 'flex-end' }}>
          <button className="btn ghost sm" onClick={() => setEdit({ path: r.path, name: r.title, auto: r.auto, saved: !!r.seo, title: r.seo?.title || '', description: r.seo?.description || '', keywords: r.seo?.keywords || '' })}>Edit SEO</button>
          {r.live && <a href={r.path} target="_blank" rel="noreferrer">Open ↗</a>}
        </div></td>
      </tr>)} />
      {edit && <Drawer title={'SEO: ' + edit.name} onClose={() => setEdit(null)}>
        <div className="sect"><div className="stack">
          <button className="btn ghost" disabled={!!s.busy || !s.data?.aiReady} onClick={async () => { const r = await s.act('suggest', { path: edit.path }, 'Written. Check it, then save.'); if (r) setEdit((e) => ({ ...e, ...r })); }}>{s.busy === 'suggest' ? 'Writing…' : 'Write with AI'}</button>
          <Field label="Page title" value={edit.title} onChange={set('title')} placeholder={edit.auto.title} hint={<Count text={edit.title} max={60} />} />
          <Field label="Meta description" rows={3} value={edit.description} onChange={set('description')} placeholder={edit.auto.description} hint={<Count text={edit.description} max={155} />} />
          <Field label="Meta keywords (comma separated)" rows={2} value={edit.keywords} onChange={set('keywords')} hint="Google ignores this tag; some other search tools read it." />
        </div></div>
        {s.err && <div className="err">{s.err}</div>}
        <div className="row">
          <button className="btn" onClick={async () => (await s.act('save', edit, 'Saved')) && setEdit(null)}>Save</button>
          <button className="btn ghost" onClick={() => setEdit(null)}>Close</button>
          {edit.saved && <button className="btn danger" onClick={async () => confirm('Remove your SEO text and use the automatic one?') && (await s.act('save', { path: edit.path }, 'Removed')) && setEdit(null)}>Use automatic</button>}
        </div>
      </Drawer>}
    </Frame>
  );
}
