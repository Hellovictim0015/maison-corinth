'use client';
import { useState } from 'react';
import { when } from './ui';
import { useSection, Frame, Field, Select, Table } from './kit';
import { Guide } from './keyguide';

/* ------------------------------------------------------------------ API keys */
export function ApiKeys() {
  const s = useSection('/api/admin/keys');
  const [values, setValues] = useState({});
  const groups = [...new Set((s.data?.fields || []).map((f) => f.group))];
  return (
    <Frame title="API keys" hint="Stored encrypted. Saved secrets are never shown again." s={s}
      right={<button className="btn" disabled={!Object.keys(values).length || !!s.busy} onClick={async () => (await s.act('saveKeys', { values }, 'Saved')) && setValues({})}>Save keys</button>}>
      {groups.map((g) => <div className="sect" key={g}><h3>{g}</h3><Guide group={g} /><div className="stack">
        {s.data.fields.filter((f) => f.group === g).map((f) => <div key={f.key} className="row" style={{ alignItems: 'flex-end' }}>
          <div style={{ flex: 1, minWidth: 220 }}>
            {f.options ? <Select label={f.label} options={f.options} value={values[f.key] ?? f.value} onChange={(v) => setValues({ ...values, [f.key]: v })} />
              : <Field label={f.label + (f.set ? ' ✓' : '')} type={f.secret ? 'password' : 'text'} autoComplete="new-password"
                value={values[f.key] ?? f.value} placeholder={f.secret && f.set ? 'Saved. Type to replace.' : ''} onChange={(v) => setValues({ ...values, [f.key]: v })} />}
          </div>
          {f.set && !f.options && <button className="btn ghost sm" onClick={() => confirm(`Remove ${f.label}?`) && s.act('saveKeys', { values: { [f.key]: '' } }, 'Removed')}>Remove</button>}
        </div>)}
      </div></div>)}
      <div className="sect"><h3>WhatsApp</h3><Guide group="WhatsApp" /></div>
    </Frame>
  );
}

/* ------------------------------------------------------------------ SEO and analytics */
const num = (n) => Number(n || 0).toLocaleString('en-IN');
const pct = (n) => (Number(n || 0) * 100).toFixed(1) + '%';

function Daily({ title, data, k }) {
  const max = Math.max(1, ...data.map((d) => d[k]));
  return (
    <div className="card" style={{ marginBottom: 16 }}><div className="cardhead"><h3>{title}</h3></div>
      <div className="bars">{data.map((d) => <div key={d.date || d.key} title={`${d.date || d.key}: ${d[k]}`}><i style={{ height: (d[k] / max) * 100 + '%' }} /></div>)}</div>
    </div>
  );
}

function Connect({ s }) {
  return s.data?.connected ? (
    <p className="muted small">Google is connected. <button className="linkish" onClick={() => confirm('Disconnect Google?') && s.act('disconnect')}>Disconnect</button></p>
  ) : (
    <div className="card" style={{ marginBottom: 16 }}>
      <p style={{ marginTop: 0 }}>1. In Google Cloud create an OAuth client and add this redirect URI:<br /><code>{s.data?.redirectUri}</code><br />2. Save the Client ID and secret under API keys.<br />3. Connect.</p>
      <a className="btn" href="/api/google/start">Connect Google</a>
    </div>
  );
}

const metricRows = (rows) => rows.map((r) => <tr key={r.key}><td>{r.key}</td><td>{num(r.clicks)}</td><td>{num(r.impressions)}</td><td>{pct(r.ctr)}</td><td>{Number(r.position).toFixed(1)}</td></tr>);
const HEAD = ['Clicks', 'Impressions', 'CTR', 'Position'];

export function Seo() {
  const s = useSection('/api/admin/seo');
  const d = s.data?.seo;
  return (
    <Frame title="SEO" hint={d ? `Google Search Console, ${d.startDate} to ${d.endDate}` : 'Clicks and positions in Google search.'} s={s}
      right={<button className="btn" disabled={!!s.busy} onClick={() => s.act('syncSeo', {}, 'Updated')}>{s.busy ? 'Syncing…' : 'Sync now'}</button>}>
      <Connect s={s} />
      {d ? <>
        <div className="stats">{[['Clicks', num(d.totals.clicks)], ['Impressions', num(d.totals.impressions)], ['CTR', pct(d.totals.ctr)], ['Average position', Number(d.totals.position).toFixed(1)]].map(([l, v]) => <div className="stat" key={l}><span>{l}</span><b>{v}</b></div>)}</div>
        <Daily title="Clicks per day" data={d.daily} k="clicks" />
        <h3 className="subhead">Close to page one (position 4 to 20)</h3>
        <Table head={['Search', ...HEAD]} empty="None yet." rows={metricRows(d.queries.filter((q) => q.position >= 4 && q.position <= 20).slice(0, 20))} />
        <h3 className="subhead">Top searches</h3><Table head={['Search', ...HEAD]} empty="No data." rows={metricRows(d.queries)} />
        <h3 className="subhead">Top pages</h3><Table head={['Page', ...HEAD]} empty="No data." rows={metricRows(d.pages)} />
      </> : <p className="muted">No data yet. Connect Google, then press Sync now.</p>}
    </Frame>
  );
}

export function Analytics() {
  const s = useSection('/api/admin/seo');
  const d = s.data?.analytics;
  const table = (title, head, rows, two) => <div style={{ minWidth: 0 }}><h3 className="subhead">{title}</h3><Table head={head} empty="No data." rows={rows.map((r) => <tr key={r.key}><td>{r.key}</td><td>{num(r.a)}</td>{two && <td>{num(r.b)}</td>}</tr>)} /></div>;
  return (
    <Frame title="Analytics" hint={d ? `Google Analytics, ${d.startDate} to ${d.endDate} · synced ${when(d.syncedAt)}` : 'Visitors, pages and where they come from.'} s={s}
      right={<button className="btn" disabled={!!s.busy} onClick={() => s.act('syncAnalytics', {}, 'Updated')}>{s.busy ? 'Syncing…' : 'Sync now'}</button>}>
      <Connect s={s} />
      {d ? <>
        <div className="stats">{[['Users', num(d.users)], ['Sessions', num(d.sessions)], ['Page views', num(d.views)], ['Engagement', pct(d.engagement)]].map(([l, v]) => <div className="stat" key={l}><span>{l}</span><b>{v}</b></div>)}</div>
        <Daily title="Users per day" data={d.daily} k="users" />
        <div className="cols">{table('Top pages', ['Page', 'Views', 'Users'], d.pages, true)}{table('Traffic sources', ['Source', 'Sessions'], d.sources)}{table('Cities', ['City', 'Users'], d.cities)}</div>
      </> : <p className="muted">No data yet. Add the measurement ID under API keys so the website records visits, connect Google, then press Sync now.</p>}
    </Frame>
  );
}
