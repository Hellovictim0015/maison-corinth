'use client';
import { useState } from 'react';
import { when } from './ui';
import { useSection, Frame, Field, Select, Table, Drawer, Tabs } from './kit';

const URL_ = '/api/admin/content';
const noKey = (s) => s.data && !s.data.aiReady && <div className="notice">Add an OpenAI or Claude API key under API keys to use the AI buttons.</div>;

export function AiTools() {
  const s = useSection(URL_);
  return (
    <Frame title="AI tools" hint="AI reads your products, sales, enquiries and Google data and suggests what to improve." s={s}
      right={<button className="btn" disabled={!!s.busy} onClick={() => s.act('analyze', {}, 'Analysis ready')}>{s.busy ? 'Analysing…' : 'Run analysis'}</button>}>
      {noKey(s)}
      {s.data?.report && <div className="card" style={{ marginBottom: 16 }}><div className="cardhead"><h3>Latest report</h3><span className="muted small">{when(s.data.report.syncedAt)}</span></div><p style={{ whiteSpace: 'pre-wrap', margin: 0 }}>{s.data.report.summary}</p></div>}
      <h3 className="subhead">AI usage log</h3>
      <Table head={['Time', 'Job', 'Result', 'Tokens']} empty="Nothing yet." rows={(s.data?.logs || []).map((l) => <tr key={l.id}><td className="nowrap">{when(l.createdAt)}</td><td>{l.job}</td><td>{l.ok ? <span className="pill delivered">OK</span> : <span className="err">{l.message}</span>}</td><td>{l.tokens}</td></tr>)} />
    </Frame>
  );
}

const RS = { pending: 'Pending', approved: 'Approved', done: 'Done', rejected: 'Rejected' };

export function Recommendations() {
  const s = useSection(URL_);
  const [f, setF] = useState('pending');
  const list = (s.data?.recommendations || []).filter((r) => r.status === f);
  return (
    <Frame title="Recommendations" hint="Ideas from the AI analysis. Approve, reject or mark done." s={s}>
      <Tabs tabs={Object.entries(RS)} value={f} onChange={setF} />
      {list.map((r) => <div className="card" key={r.id} style={{ marginBottom: 12 }}>
        <div className="cardhead"><h3>{r.title}</h3><span className="pill">{r.category} · {r.priority}</span></div>
        <p>{r.detail}</p>
        <div className="row">{Object.entries(RS).filter(([k]) => k !== r.status).map(([k, l]) => <button key={k} className="btn ghost sm" onClick={() => s.act('recStatus', { id: r.id, status: k })}>{k === 'pending' ? 'Move to pending' : l}</button>)}</div>
      </div>)}
      {s.data && !list.length && <p className="muted">Nothing here. Run an analysis under AI tools.</p>}
    </Frame>
  );
}

function Pages({ kind, title, hint }) {
  const s = useSection(URL_);
  const [topic, setTopic] = useState('');
  const [focus, setFocus] = useState('wall mouldings');
  const [topics, setTopics] = useState([]);
  const [edit, setEdit] = useState(null);
  const blog = kind === 'blog';
  const list = (s.data?.pages || []).filter((p) => p.kind === kind);
  const path = (p) => (blog ? '/blog/' : '/areas/') + p.slug;
  const set = (k) => (v) => setEdit((e) => ({ ...e, [k]: v }));
  const write = async () => (await s.act(blog ? 'writeBlog' : 'writeLocation', blog ? { title: topic } : { city: topic, focus }, 'Draft ready')) && setTopic('');
  return (
    <Frame title={title} hint={hint} s={s}>
      {noKey(s)}
      <div className="card stackc" style={{ marginBottom: 16 }}>
        <div className="row">
          <input type="text" style={{ flex: 1, minWidth: 200 }} placeholder={blog ? 'Topic, e.g. How to plan wall panels' : 'City, e.g. Raipur'} value={topic} onChange={(e) => setTopic(e.target.value)} />
          {!blog && <input type="text" style={{ maxWidth: 220 }} value={focus} onChange={(e) => setFocus(e.target.value)} aria-label="Product focus" />}
          <button className="btn" disabled={!!s.busy} onClick={write}>{s.busy.startsWith('write') ? 'Writing…' : 'Write with AI'}</button>
          <button className="btn ghost" disabled={!topic.trim()} onClick={async () => (await s.act('newPage', { kind, title: topic }, 'Draft added')) && setTopic('')}>Write myself</button>
          {blog && <button className="btn ghost" disabled={!!s.busy} onClick={async () => { const r = await s.act('topics', {}, ''); if (r) setTopics(r.topics); }}>Suggest topics</button>}
        </div>
        {blog && topics.length > 0 && <div className="chips" style={{ margin: 0 }}>{topics.map((t) => <button key={t} className="chip" onClick={() => setTopic(t)}>{t}</button>)}</div>}
      </div>
      <Table head={['Title', 'Status', 'Updated', '']} empty="No pages yet." rows={list.map((p) => <tr key={p.id} className="click" onClick={() => setEdit(p)}>
        <td><b>{p.title}</b><div className="muted small">{path(p)}</div></td><td><span className={'pill ' + (p.status === 'published' ? 'delivered' : 'new')}>{p.status}</span></td><td>{when(p.updatedAt)}</td>
        <td>{p.status === 'published' && <a href={path(p)} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>Open ↗</a>}</td>
      </tr>)} />
      {edit && <Drawer title="Edit page" onClose={() => setEdit(null)}>
        <div className="sect"><div className="stack">
          <Field label="Title" value={edit.title} onChange={set('title')} />
          <Field label="Short summary (shown in Google)" value={edit.excerpt} onChange={set('excerpt')} />
          <Field label="Text" rows={16} value={edit.body} onChange={set('body')} hint={'Start a heading with "## ". Leave an empty line between paragraphs.'} />
          {edit.image && <img src={'/uploads/' + edit.image} alt="" style={{ maxWidth: '100%', borderRadius: 10 }} />}
          <div className="row"><button className="btn ghost sm" disabled={!!s.busy} onClick={async () => { const r = await s.act('cover', { id: edit.id }, 'Image ready'); if (r) set('image')(r.image); }}>{s.busy === 'cover' ? 'Creating…' : 'Create AI cover image'}</button>{edit.image && <button className="btn ghost sm" onClick={() => set('image')('')}>Remove image</button>}</div>
          <Select label="Status" value={edit.status} onChange={set('status')} options={[['draft', 'Draft (not on the website)'], ['published', 'Published']]} />
        </div></div>
        {s.err && <div className="err">{s.err}</div>}
        <div className="row">
          <button className="btn" onClick={async () => (await s.act('savePage', edit, 'Saved')) && setEdit(null)}>Save</button>
          <button className="btn ghost" onClick={() => setEdit(null)}>Close</button>
          <button className="btn danger" onClick={async () => confirm(`Delete "${edit.title}" permanently?`) && (await s.act('deletePage', { id: edit.id })) && setEdit(null)}>Delete</button>
        </div>
      </Drawer>}
    </Frame>
  );
}
export const Blogs = () => <Pages key="blog" kind="blog" title="Blogs" hint="Articles on your website at /blog. Read every AI draft before publishing." />;
export const Locations = () => <Pages key="area" kind="area" title="Location Pages" hint="One page per city, so people searching there can find you." />;
