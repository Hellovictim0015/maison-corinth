'use client';
import { useEffect, useState } from 'react';
import { call } from './ui';
import { Table, Tabs } from './kit';

export default function ProductStats() {
  const [days, setDays] = useState('30');
  const [by, setBy] = useState('views');
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    setErr('');
    call('/api/admin/product-stats?days=' + days).then((d) => setRows(d.rows)).catch((e) => setErr(e.message));
  }, [days]);
  const list = [...(rows || [])].sort((a, b) => b[by] - a[by] || a.name.localeCompare(b.name));
  const total = (k) => list.reduce((n, r) => n + r[k], 0);
  const rate = (carts, views) => (views ? Math.round((carts / views) * 100) + '%' : '—');
  return (
    <>
      <div className="top"><div><h1>Product Views</h1><p className="hint">How often each product was opened and added to the cart. Your own visits while signed in here are not counted.</p></div></div>
      {err && <div className="notice">{err}</div>}
      <Tabs tabs={[['1', 'Today'], ['7', 'Last 7 days'], ['30', 'Last 30 days'], ['0', 'All time']]} value={days} onChange={setDays} />
      <div className="stats">{[['Product views', total('views')], ['Added to cart', total('carts')], ['Views that reached cart', rate(total('carts'), total('views'))]].map(([l, v]) => <div className="stat" key={l}><span>{l}</span><b>{v}</b></div>)}</div>
      <Tabs tabs={[['views', 'Most viewed'], ['carts', 'Most added to cart']]} value={by} onChange={setBy} />
      <Table head={['Product', 'Views', 'Added to cart', 'Cart rate']} empty={rows ? 'No products yet.' : 'Loading…'} rows={list.map((r) => <tr key={r.id}>
        <td><b>{r.name}</b></td><td>{r.views}</td><td>{r.carts}</td><td>{rate(r.carts, r.views)}</td>
      </tr>)} />
    </>
  );
}
