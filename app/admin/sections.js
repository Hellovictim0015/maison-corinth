'use client';
import { useEffect, useState } from 'react';
import { call, rupee, when, useToast, STATUS } from './ui';

const Empty = ({ cols, children }) => <tr><td colSpan={cols} className="muted">{children}</td></tr>;
const Head = ({ title, hint, children }) => (
  <div className="top"><div><h1>{title}</h1>{hint && <p className="hint">{hint}</p>}</div>{children}</div>
);
const day = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

/* ------------------------------------------------------------------ dashboard */
function Bars({ title, data, k, format }) {
  const max = Math.max(1, ...data.map((d) => d[k]));
  const total = data.reduce((a, d) => a + d[k], 0);
  return (
    <div className="card">
      <div className="cardhead"><h3>{title}</h3><b>{format(total)}</b></div>
      <div className="bars">
        {data.map((d) => <div key={d.date} title={`${day(d.date)}: ${format(d[k])}`}><i style={{ height: d[k] ? Math.max(3, (d[k] / max) * 100) + '%' : 0 }} /></div>)}
      </div>
      <div className="axis"><span>{day(data[0].date)}</span><span>Today</span></div>
    </div>
  );
}

export function Dashboard({ go }) {
  const [s, setS] = useState(null);
  const [orders, setOrders] = useState([]);
  const [err, setErr] = useState('');
  useEffect(() => {
    call('/api/admin/stats').then(setS).catch((e) => setErr(e.message));
    call('/api/admin/orders').then((o) => setOrders(o.filter((x) => !['pending_payment', 'payment_failed'].includes(x.status)).slice(0, 6))).catch(() => {});
  }, []);
  const Stat = ({ label, value, tab }) => (
    <button className="stat" onClick={() => tab && go(tab)}><span>{label}</span><b>{s ? value : '…'}</b></button>
  );
  return (
    <>
      <Head title="Dashboard" hint="Sales, orders and enquiries at a glance." />
      {err && <div className="err">{err}</div>}
      <div className="stats">
        <Stat label="Revenue" value={rupee(s?.revenue)} tab="orders" />
        <Stat label="Paid orders" value={s?.orders} tab="orders" />
        <Stat label="New orders" value={s?.newOrders} tab="orders" />
        <Stat label="New enquiries" value={s?.newEnquiries} tab="enquiries" />
        <Stat label="Customer accounts" value={s?.customers} tab="customers" />
        <Stat label="Products" value={s?.products} tab="products" />
      </div>
      {s && <div className="cols">
        <Bars title="Revenue, last 30 days" data={s.daily} k="revenue" format={rupee} />
        <Bars title="Orders, last 30 days" data={s.daily} k="orders" format={(n) => String(n)} />
        <div className="card">
          <div className="cardhead"><h3>Best selling, last 90 days</h3></div>
          {s.top.map((t) => <div className="rank" key={t.name}><span>{t.name}</span><span>{t.qty} sold · {rupee(t.revenue)}</span></div>)}
          {!s.top.length && <p className="muted">No sales yet.</p>}
        </div>
        <div className="card">
          <div className="cardhead"><h3>Orders by status</h3></div>
          {s.statuses.map((x) => <div className="rank" key={x.status}><span className={'pill ' + x.status}>{STATUS[x.status] || x.status}</span><span>{x.n}</span></div>)}
          {!s.statuses.length && <p className="muted">No orders yet.</p>}
        </div>
      </div>}
      <h3 className="subhead">Latest orders</h3>
      <div className="tw"><table><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th><th>Placed</th></tr></thead>
        <tbody>
          {orders.map((o) => <tr key={o.id} className="click" onClick={() => go('orders')}><td><b>{o.no}</b></td><td>{o.name}</td><td>{rupee(o.total)}</td><td><span className={'pill ' + o.status}>{STATUS[o.status]}</span></td><td>{when(o.createdAt)}</td></tr>)}
          {!orders.length && <Empty cols={5}>No paid orders yet.</Empty>}
        </tbody></table></div>
    </>
  );
}

/* ------------------------------------------------------------------ customers */
export function Customers() {
  const [list, setList] = useState(null);
  const [find, setFind] = useState('');
  const [open, setOpen] = useState(null);
  useEffect(() => { call('/api/admin/customers').then(setList).catch(() => setList([])); }, []);
  const f = find.trim().toLowerCase();
  const shown = (list || []).filter((c) => !f || (c.name + ' ' + c.phone + ' ' + c.city).toLowerCase().includes(f));
  return (
    <>
      <Head title="Customers" hint="Everyone who has logged in or placed an order, one row per mobile number." />
      <input className="search" type="text" placeholder="Search name, mobile or city" value={find} onChange={(e) => setFind(e.target.value)} />
      <div className="tw"><table><thead><tr><th>Customer</th><th>Mobile</th><th>City</th><th>Paid orders</th><th>Spent</th><th>Last activity</th></tr></thead>
        <tbody>
          {shown.map((c) => <tr key={c.phone} className="click" onClick={() => setOpen(c)}>
            <td><b>{c.name || 'No name yet'}</b><div className="muted small">{c.account ? 'account' : 'guest'}</div></td>
            <td>{c.phone}</td><td>{c.city || '—'}</td><td>{c.paidOrders}</td><td>{rupee(c.spent)}</td><td>{when(c.lastAt)}</td>
          </tr>)}
          {!shown.length && <Empty cols={6}>{list ? 'No customers found.' : 'Loading…'}</Empty>}
        </tbody></table></div>
      {open && <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && setOpen(null)}>
        <div className="panel" style={{ width: 560 }}>
          <h2>{open.name || open.phone}</h2>
          <div className="sect"><p style={{ margin: 0 }}>{open.phone} · <a href={'https://wa.me/91' + open.phone} target="_blank" rel="noreferrer">WhatsApp</a> · <a href={'tel:' + open.phone}>Call</a></p></div>
          <div className="sect"><h3>Orders</h3>
            {open.orders.map((o) => <div className="rank" key={o.no}><span><b>{o.no}</b> <span className="muted small">{when(o.createdAt)}</span></span><span>{rupee(o.total)} <span className={'pill ' + o.status}>{STATUS[o.status] || o.status}</span></span></div>)}
            {!open.orders.length && <p className="muted">No orders yet.</p>}
          </div>
          <button className="btn ghost" onClick={() => setOpen(null)}>Close</button>
        </div>
      </div>}
    </>
  );
}

/* ------------------------------------------------------------------ enquiries */
const ESTATUS = { new: 'New', contacted: 'Contacted', closed: 'Closed' };

export function Enquiries() {
  const [list, setList] = useState(null);
  const [f, setF] = useState('all');
  const [open, setOpen] = useState(null);
  const [toast, say] = useToast();
  const load = () => call('/api/admin/enquiries').then(setList).catch(() => setList([]));
  useEffect(() => { load(); }, []);
  const save = async () => {
    try { await call('/api/admin/enquiries/' + open.id, 'PUT', open); setOpen(null); say('Saved'); load(); } catch (e) { say(e.message); }
  };
  const del = async () => {
    if (!confirm(`Delete the enquiry from "${open.name}" permanently?`)) return;
    try { await call('/api/admin/enquiries/' + open.id, 'DELETE'); setOpen(null); say('Deleted'); load(); } catch (e) { say(e.message); }
  };
  const shown = (list || []).filter((e) => f === 'all' || e.status === f);
  return (
    <>
      <Head title="Enquiries" hint="Messages sent from the enquiry form on the website's Help page."><button className="btn ghost sm" onClick={load}>Refresh</button></Head>
      <div className="chips">{[['all', 'All'], ...Object.entries(ESTATUS)].map(([k, l]) => <button key={k} className={'chip' + (f === k ? ' on' : '')} onClick={() => setF(k)}>{l}</button>)}</div>
      <div className="tw"><table><thead><tr><th>Name</th><th>Mobile</th><th>Interested in</th><th>Status</th><th>Received</th></tr></thead>
        <tbody>
          {shown.map((e) => <tr key={e.id} className="click" onClick={() => setOpen(e)}>
            <td><b>{e.name}</b></td><td>{e.phone}</td><td>{e.service}</td><td><span className={'pill ' + e.status}>{ESTATUS[e.status]}</span></td><td>{when(e.createdAt)}</td>
          </tr>)}
          {!shown.length && <Empty cols={5}>{list ? 'No enquiries here.' : 'Loading…'}</Empty>}
        </tbody></table></div>
      {open && <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && setOpen(null)}>
        <div className="panel" style={{ width: 560 }}>
          <h2>{open.name}</h2>
          <div className="sect"><dl className="kv"><dt>Mobile</dt><dd>{open.phone} · <a href={'https://wa.me/91' + open.phone} target="_blank" rel="noreferrer">WhatsApp</a> · <a href={'tel:' + open.phone}>Call</a></dd><dt>Interested in</dt><dd>{open.service}</dd><dt>Received</dt><dd>{when(open.createdAt)}</dd><dt>Message</dt><dd>{open.message || '—'}</dd></dl></div>
          <div className="sect"><div className="stack">
            <div className="field"><label>Status</label><select value={open.status} onChange={(e) => setOpen({ ...open, status: e.target.value })}>{Object.entries(ESTATUS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
            <div className="field"><label>Internal note</label><textarea value={open.note} onChange={(e) => setOpen({ ...open, note: e.target.value })} /></div>
          </div></div>
          <div className="row"><button className="btn" onClick={save}>Save</button><button className="btn ghost" onClick={() => setOpen(null)}>Close</button><button className="btn danger" onClick={del}>Delete</button></div>
        </div>
      </div>}
      {toast}
    </>
  );
}

/* ------------------------------------------------------------------ activity logs */
export function Logs() {
  const [list, setList] = useState(null);
  const [find, setFind] = useState('');
  const load = () => call('/api/admin/logs').then(setList).catch(() => setList([]));
  useEffect(() => { load(); }, []);
  const f = find.trim().toLowerCase();
  const shown = (list || []).filter((l) => !f || (l.action + ' ' + l.target).toLowerCase().includes(f));
  return (
    <>
      <Head title="Activity logs" hint="The last 300 logins and changes."><button className="btn ghost sm" onClick={load}>Refresh</button></Head>
      <input className="search" type="text" placeholder="Search action or item" value={find} onChange={(e) => setFind(e.target.value)} />
      <div className="tw"><table><thead><tr><th>Time</th><th>Action</th><th>Item</th><th>IP</th></tr></thead>
        <tbody>
          {shown.map((l) => <tr key={l.id}><td className="nowrap">{when(l.createdAt)}</td><td>{l.action}</td><td>{l.target || '—'}</td><td className="muted">{l.ip}</td></tr>)}
          {!shown.length && <Empty cols={4}>{list ? 'No activity yet.' : 'Loading…'}</Empty>}
        </tbody></table></div>
    </>
  );
}
