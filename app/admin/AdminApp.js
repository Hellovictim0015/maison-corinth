'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

const rupee = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
const when = (d) => (d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
const STATUS = { new: 'New', processing: 'Processing', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled', pending_payment: 'Awaiting payment', payment_failed: 'Payment failed' };
const STYLES = [
  ['', 'None (use my photo)'],
  ['acanthus', 'Acanthus corner (3D)'],
  ['palmette', 'Palmette corner (3D)'],
  ['ribbon', 'Ribbon corner (3D)'],
  ['arch', 'Curved arch (3D)'],
  ['urn', 'Classical urn (3D)'],
];

async function call(url, method = 'GET', data) {
  const res = await fetch(url, { method, headers: data ? { 'Content-Type': 'application/json' } : undefined, body: data ? JSON.stringify(data) : undefined });
  let j = {};
  try { j = await res.json(); } catch {}
  if (res.status === 401 && !url.includes('/login')) window.dispatchEvent(new Event('mc-auth-out'));
  if (!res.ok) throw new Error(j.error || 'Request failed');
  return j;
}

async function upload(files) {
  const fd = new FormData();
  [...files].forEach((f) => fd.append('file', f));
  const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(j.error || 'Upload failed');
  return j.files;
}

function useToast() {
  const [msg, setMsg] = useState('');
  const t = useRef();
  const show = useCallback((m) => { setMsg(m); clearTimeout(t.current); t.current = setTimeout(() => setMsg(''), 2600); }, []);
  return [msg ? <div className="toast" role="status">{msg}</div> : null, show];
}

/* ------------------------------------------------------------------ upload zone */
function UploadZone({ onFiles, multiple = false, label = 'Drag images here, or click to choose' }) {
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const input = useRef();
  const go = async (files) => {
    if (!files.length) return;
    setBusy(true); setErr('');
    try { onFiles(await upload(multiple ? files : [files[0]])); } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  return (
    <div>
      <div
        className={'drop' + (over ? ' over' : '')}
        onClick={() => input.current.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); go([...e.dataTransfer.files]); }}
      >
        {busy ? 'Uploading…' : label}
        <input ref={input} type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" multiple={multiple} hidden onChange={(e) => { go([...e.target.files]); e.target.value = ''; }} />
      </div>
      {err && <div className="err">{err}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ login */
function Login({ onIn }) {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { await call('/api/admin/login', 'POST', { password: pw }); onIn(); } catch (x) { setErr(x.message); }
    setBusy(false);
  };
  return (
    <div className="login">
      <form onSubmit={submit}>
        <h1>Maison Corinth admin</h1>
        <div className="field"><label htmlFor="pw">Password</label><input id="pw" type="password" autoFocus value={pw} onChange={(e) => setPw(e.target.value)} /></div>
        <div className="err">{err}</div>
        <button className="btn" disabled={busy || !pw}>{busy ? 'Checking…' : 'Login'}</button>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ dashboard */
function Dashboard({ go }) {
  const [s, setS] = useState(null);
  const [orders, setOrders] = useState([]);
  useEffect(() => { call('/api/admin/stats').then(setS).catch(() => {}); call('/api/admin/orders').then((o) => setOrders(o.filter((x) => !['pending_payment', 'payment_failed'].includes(x.status)).slice(0, 6))).catch(() => {}); }, []);
  return (
    <>
      <div className="top"><h1>Dashboard</h1></div>
      <div className="stats">
        <div className="stat"><span>New orders</span><b>{s ? s.newOrders : '…'}</b></div>
        <div className="stat"><span>Paid orders</span><b>{s ? s.orders : '…'}</b></div>
        <div className="stat"><span>Revenue</span><b>{s ? rupee(s.revenue) : '…'}</b></div>
        <div className="stat"><span>Products</span><b>{s ? s.products : '…'}</b></div>
        <div className="stat"><span>Categories</span><b>{s ? s.categories : '…'}</b></div>
        <div className="stat"><span>Customers (login)</span><b>{s ? s.customers : '…'}</b></div>
      </div>
      <h3 style={{ marginBottom: 12 }}>Latest orders</h3>
      <div className="tw"><table><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th><th>Placed</th></tr></thead>
        <tbody>
          {orders.map((o) => <tr key={o.id} className="click" onClick={() => go('orders')}><td><b>{o.no}</b></td><td>{o.name}</td><td>{rupee(o.total)}</td><td><span className={'pill ' + o.status}>{STATUS[o.status]}</span></td><td>{when(o.createdAt)}</td></tr>)}
          {!orders.length && <tr><td colSpan="5" style={{ color: 'var(--muted)' }}>No paid orders yet.</td></tr>}
        </tbody></table></div>
    </>
  );
}

/* ------------------------------------------------------------------ categories */
function Categories() {
  const [list, setList] = useState([]);
  const [edit, setEdit] = useState(null);
  const [toast, say] = useToast();
  const load = () => call('/api/admin/categories').then(setList).catch(() => {});
  useEffect(() => { load(); }, []);
  const del = async (c) => {
    if (!confirm(`Delete category "${c.name}"? Its ${c.products} product(s) stay in the shop but lose their category.`)) return;
    await call('/api/admin/categories/' + c.id, 'DELETE'); say('Category deleted'); load();
  };
  return (
    <>
      <div className="top"><h1>Categories</h1><button className="btn" onClick={() => setEdit({ name: '', image: '', sort: list.length })}>+ New category</button></div>
      <div className="tw"><table><thead><tr><th></th><th>Name</th><th>Products</th><th>Order</th><th></th></tr></thead>
        <tbody>
          {list.map((c) => <tr key={c.id}>
            <td><div className="thumb">{c.image ? <img src={'/uploads/' + c.image} alt="" /> : null}</div></td>
            <td><b>{c.name}</b><div style={{ color: 'var(--muted)', fontSize: '.8rem' }}>/{c.slug}</div></td><td>{c.products}</td><td>{c.sort}</td>
            <td style={{ textAlign: 'right' }}><div className="row" style={{ justifyContent: 'flex-end' }}><button className="btn ghost sm" onClick={() => setEdit(c)}>Edit</button><button className="btn danger sm" onClick={() => del(c)}>Delete</button></div></td>
          </tr>)}
          {!list.length && <tr><td colSpan="5" style={{ color: 'var(--muted)' }}>No categories yet.</td></tr>}
        </tbody></table></div>
      {edit && <CategoryForm cat={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); say('Saved'); load(); }} />}
      {toast}
    </>
  );
}

function CategoryForm({ cat, onClose, onSaved }) {
  const [c, setC] = useState(cat);
  const [err, setErr] = useState('');
  const save = async () => {
    setErr('');
    try { c.id ? await call('/api/admin/categories/' + c.id, 'PUT', c) : await call('/api/admin/categories', 'POST', c); onSaved(); } catch (e) { setErr(e.message); }
  };
  return (
    <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="panel" style={{ width: 520 }}>
        <h2>{c.id ? 'Edit category' : 'New category'}</h2>
        <div className="sect"><div className="stack">
          <div className="field"><label>Name</label><input type="text" value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} autoFocus /></div>
          <div className="field"><label>Display order</label><input type="number" value={c.sort} onChange={(e) => setC({ ...c, sort: e.target.value })} /></div>
          <div className="field"><label>Image (optional)</label>
            {c.image ? <div className="imgs"><div className="im"><img src={'/uploads/' + c.image} alt="" /><button className="x" onClick={() => setC({ ...c, image: '' })}>×</button></div></div> : <UploadZone onFiles={(f) => setC({ ...c, image: f[0] })} />}
          </div>
        </div></div>
        <div className="err">{err}</div>
        <div className="row"><button className="btn" onClick={save}>Save category</button><button className="btn ghost" onClick={onClose}>Cancel</button></div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ products */
const blank = { name: '', shortName: '', categoryId: '', price: '', sizes: [], mrp: '', tag: '', shortDescription: '', description: '', specs: ['', '', ''], images: [], colors: [], bg: '#F6E7C6', bg2: '', style: '', featured: false, active: true };

function Products() {
  const [list, setList] = useState([]);
  const [cats, setCats] = useState([]);
  const [edit, setEdit] = useState(null);
  const [toast, say] = useToast();
  const load = () => { call('/api/admin/products').then(setList).catch(() => {}); call('/api/admin/categories').then(setCats).catch(() => {}); };
  useEffect(() => { load(); }, []);
  const del = async (p) => {
    if (!confirm(`Delete "${p.name}" permanently? Its uploaded images are removed too.`)) return;
    await call('/api/admin/products/' + p.id, 'DELETE'); say('Product deleted'); load();
  };
  const catName = (id) => cats.find((c) => c.id === id)?.name || '—';
  return (
    <>
      <div className="top"><h1>Products</h1><button className="btn" onClick={() => setEdit({ ...blank, categoryId: cats[0]?.id || '' })}>+ Add product</button></div>
      <div className="tw"><table><thead><tr><th></th><th>Product</th><th>Category</th><th>Price</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {list.map((p) => <tr key={p.id}>
            <td><div className="thumb" style={p.bg ? { background: p.bg } : null}>{p.images[0] ? <img src={'/uploads/' + p.images[0]} alt="" /> : <span style={{ fontSize: '.6rem', color: 'var(--muted)' }}>{p.style ? '3D' : ''}</span>}</div></td>
            <td><b>{p.name}</b>{p.featured && <span className="pill" style={{ marginLeft: 8 }}>Featured</span>}</td>
            <td>{catName(p.categoryId)}</td>
            <td>{rupee(p.price)}{p.mrp ? <s style={{ color: 'var(--muted)', marginLeft: 6 }}>{rupee(p.mrp)}</s> : null}</td>
            <td><span className={'pill' + (p.active ? '' : ' off')}>{p.active ? 'Live' : 'Hidden'}</span></td>
            <td style={{ textAlign: 'right' }}><div className="row" style={{ justifyContent: 'flex-end' }}><button className="btn ghost sm" onClick={() => setEdit({ ...blank, ...p, mrp: p.mrp || '', specs: [...p.specs, '', '', ''].slice(0, Math.max(3, p.specs.length)) })}>Edit</button><button className="btn danger sm" onClick={() => del(p)}>Delete</button></div></td>
          </tr>)}
          {!list.length && <tr><td colSpan="6" style={{ color: 'var(--muted)' }}>No products yet. Add your first one.</td></tr>}
        </tbody></table></div>
      {edit && <ProductForm prod={edit} cats={cats} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); say('Saved'); load(); }} />}
      {toast}
    </>
  );
}

function ProductForm({ prod, cats, onClose, onSaved }) {
  const [p, setP] = useState(prod);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setP((x) => ({ ...x, [k]: v }));
  const move = (i) => setP((x) => { const a = [...x.images]; const [m] = a.splice(i, 1); a.unshift(m); return { ...x, images: a }; });
  const setColor = (i, patch) => setP((x) => ({ ...x, colors: x.colors.map((c, j) => (j === i ? { ...c, ...patch } : c)) }));
  const setSize = (i, patch) => setP((x) => ({ ...x, sizes: x.sizes.map((s, j) => (j === i ? { ...s, ...patch } : s)) }));
  const save = async () => {
    setErr(''); setBusy(true);
    try {
      const payload = { ...p, specs: p.specs.filter((s) => s.trim()) };
      p.id ? await call('/api/admin/products/' + p.id, 'PUT', payload) : await call('/api/admin/products', 'POST', payload);
      onSaved();
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  const bgCss = p.bg ? (p.bg2 ? `linear-gradient(160deg,${p.bg},${p.bg2})` : `radial-gradient(circle at 50% 38%,#fff,${p.bg} 82%)`) : undefined;
  return (
    <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="panel">
        <h2>{p.id ? 'Edit product' : 'Add product'}</h2>
        <div className="sect"><h3>Basics</h3><div className="stack">
          <div className="field"><label>Product name *</label><input type="text" value={p.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. Acanthus corner, set of 4" /></div>
          <div className="grid2">
            <div className="field"><label>Short name (cards)</label><input type="text" value={p.shortName} onChange={(e) => set('shortName', e.target.value)} placeholder="Acanthus corner" /></div>
            <div className="field"><label>Category</label><select value={p.categoryId || ''} onChange={(e) => set('categoryId', e.target.value)}><option value="">No category</option>{cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          </div>
          <div className="grid3">
            <div className="field"><label>Price (₹) *</label><input type="number" min="0" value={p.price} disabled={p.sizes.length > 0} onChange={(e) => set('price', e.target.value)} />{p.sizes.length > 0 && <small>Taken from the sizes below.</small>}</div>
            <div className="field"><label>MRP (₹, optional)</label><input type="number" min="0" value={p.mrp} onChange={(e) => set('mrp', e.target.value)} /></div>
            <div className="field"><label>Badge</label><input type="text" value={p.tag} onChange={(e) => set('tag', e.target.value)} placeholder="Best seller, New…" /></div>
          </div>
          <div className="field"><label>Short description (shown on the home page)</label><input type="text" maxLength={200} value={p.shortDescription || ''} onChange={(e) => set('shortDescription', e.target.value)} placeholder="One line about the product" /><small>{(p.shortDescription || '').length}/200 characters. If left empty, the full description is used.</small></div>
          <div className="field"><label>Description</label><textarea value={p.description} onChange={(e) => set('description', e.target.value)} /></div>
          <div className="field"><label>Highlights (shown as small tags, up to 6)</label>
            <div className="grid3">{p.specs.map((s, i) => <input key={i} type="text" value={s} placeholder={['Leaf + scroll', '148 mm', '4 pcs'][i] || 'Highlight'} onChange={(e) => set('specs', p.specs.map((x, j) => (j === i ? e.target.value : x)))} />)}</div>
            {p.specs.length < 6 && <button className="btn ghost sm" style={{ alignSelf: 'flex-start' }} onClick={() => set('specs', [...p.specs, ''])}>+ more</button>}
          </div>
          <div className="row">
            <label className="row"><input type="checkbox" checked={p.featured} onChange={(e) => set('featured', e.target.checked)} /> Featured (shown first on the home page)</label>
            <label className="row"><input type="checkbox" checked={p.active} onChange={(e) => set('active', e.target.checked)} /> Visible in the shop</label>
          </div>
        </div></div>

        <div className="sect"><h3>Images & background</h3>
          <div className="grid2">
            <div className="stack">
              <UploadZone multiple onFiles={(f) => set('images', [...p.images, ...f].slice(0, 8))} label="Drag product images here, or click (up to 8)" />
              <div className="imgs">{p.images.map((f, i) => <div key={f} className={'im' + (i === 0 ? ' main' : '')}><img src={'/uploads/' + f} alt="" /><button className="x" title="Remove" onClick={() => set('images', p.images.filter((x) => x !== f))}>×</button>{i === 0 ? <span className="mk">Main</span> : <button className="mk" onClick={() => move(i)}>Make main</button>}</div>)}</div>
              <div className="field"><label>Background behind the mould</label>
                <div className="row">
                  <input type="color" value={p.bg || '#F6E7C6'} onChange={(e) => set('bg', e.target.value)} />
                  <span style={{ color: 'var(--muted)' }}>and (optional) second colour for a gradient</span>
                  <input type="color" value={p.bg2 || '#ffffff'} onChange={(e) => set('bg2', e.target.value)} />
                  {p.bg2 && <button className="btn ghost sm" onClick={() => set('bg2', '')}>Clear gradient</button>}
                </div>
                <div className="row" style={{ marginTop: 6 }}>{['#F6E7C6', '#F6DACB', '#D6E6D8', '#DCE6EE', '#EFE0F0', '#2f3b52'].map((c) => <button key={c} title={c} onClick={() => set('bg', c)} style={{ width: 28, height: 28, borderRadius: '50%', background: c, border: '1px solid var(--line)' }} />)}</div>
              </div>
              <div className="field"><label>3D preset (only for the built-in designs)</label><select value={p.style} onChange={(e) => set('style', e.target.value)}>{STYLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select><small>Leave on "None" for normal products with photos.</small></div>
            </div>
            <div className="preview"><span style={{ color: 'var(--muted)', fontSize: '.8rem' }}>PREVIEW</span>
              <div className="niche" style={{ background: bgCss }}>{p.images[0] ? <img src={'/uploads/' + p.images[0]} alt="" /> : <span style={{ color: 'var(--muted)', fontSize: '.8rem', padding: 20, textAlign: 'center' }}>{p.style ? '3D preset' : 'Your image appears here'}</span>}</div>
              <b>{p.shortName || p.name || 'Product name'}</b><span style={{ color: 'var(--goldd)' }}>{p.price ? rupee(p.price) : ''}</span>
            </div>
          </div>
        </div>

        <div className="sect"><h3>Sizes and prices</h3>
          <p style={{ margin: '0 0 12px', color: 'var(--muted)' }}>Optional. Add a row for each size with its own price; the customer picks one. MRP is not used when sizes are added.</p>
          {p.sizes.map((s, i) => <div className="sizerow" key={i}>
            <input type="text" value={s.name} placeholder="Name, e.g. Small" onChange={(e) => setSize(i, { name: e.target.value })} />
            <input type="number" min="0" step="any" value={s.width || ''} placeholder="Width" onChange={(e) => setSize(i, { width: e.target.value })} />
            <span>×</span>
            <input type="number" min="0" step="any" value={s.height || ''} placeholder="Height" onChange={(e) => setSize(i, { height: e.target.value })} />
            <select value={s.unit} onChange={(e) => setSize(i, { unit: e.target.value })}><option value="cm">cm</option><option value="mm">mm</option></select>
            <input type="number" min="1" value={s.price} placeholder="Price ₹" onChange={(e) => setSize(i, { price: e.target.value })} />
            <button className="btn danger sm" onClick={() => set('sizes', p.sizes.filter((_, j) => j !== i))}>Remove</button>
          </div>)}
          {p.sizes.length < 8 && <button className="btn ghost sm" onClick={() => set('sizes', [...p.sizes, { name: ['Small', 'Medium', 'Large'][p.sizes.length] || '', width: '', height: '', unit: p.sizes[0]?.unit || 'cm', price: '' }])}>+ Add size</button>}
        </div>

        <div className="sect"><h3>Colours / finishes</h3>
          <p style={{ margin: '0 0 12px', color: 'var(--muted)' }}>Customers pick one when adding to cart. Add a photo per colour if the look changes.</p>
          {p.colors.map((c, i) => <div className="colrow" key={i}>
            <input type="color" value={c.hex} onChange={(e) => setColor(i, { hex: e.target.value })} />
            <input type="text" value={c.name} placeholder="Colour name, e.g. Antique gold" onChange={(e) => setColor(i, { name: e.target.value })} />
            <ColorImage c={c} onChange={(image) => setColor(i, { image })} />
            <button className="btn danger sm x" onClick={() => set('colors', p.colors.filter((_, j) => j !== i))}>Remove</button>
          </div>)}
          <div className="row">
            <button className="btn ghost sm" onClick={() => set('colors', [...p.colors, { name: '', hex: '#d9ae56', image: '' }])}>+ Add colour</button>
            {!p.colors.length && <button className="btn ghost sm" onClick={() => set('colors', [{ name: 'Antique gold', hex: '#d9ae56', image: '' }, { name: 'Ivory plaster', hex: '#efe9da', image: '' }, { name: 'Sage patina', hex: '#93c3aa', image: '' }, { name: 'Rose gold', hex: '#e6ab96', image: '' }])}>Use the 4 standard finishes</button>}
          </div>
          {p.style && <small style={{ display: 'block', marginTop: 8, color: 'var(--muted)' }}>3D presets always use the 4 standard finishes.</small>}
        </div>

        <div className="err">{err}</div>
        <div className="row"><button className="btn" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save product'}</button><button className="btn ghost" onClick={onClose}>Cancel</button></div>
      </div>
    </div>
  );
}

function ColorImage({ c, onChange }) {
  const input = useRef();
  const pick = async (files) => { try { onChange((await upload([files[0]]))[0]); } catch (e) { alert(e.message); } };
  return (
    <div>
      <div className="mini" title="Photo for this colour (optional)" onClick={() => (c.image ? onChange('') : input.current.click())}>{c.image ? <img src={'/uploads/' + c.image} alt="" /> : 'photo'}</div>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => e.target.files.length && pick(e.target.files)} />
    </div>
  );
}

/* ------------------------------------------------------------------ orders */
function Orders() {
  const [list, setList] = useState([]);
  const [f, setF] = useState('paid');
  const [open, setOpen] = useState(null);
  const [toast, say] = useToast();
  const load = () => call('/api/admin/orders').then(setList).catch(() => {});
  useEffect(() => { load(); }, []);
  const shown = list.filter((o) => (f === 'paid' ? !['pending_payment', 'payment_failed'].includes(o.status) : f === 'all' ? true : o.status === f));
  const tabs = [['paid', 'All paid'], ['new', 'New'], ['processing', 'Processing'], ['shipped', 'Shipped'], ['delivered', 'Delivered'], ['cancelled', 'Cancelled'], ['pending_payment', 'Unpaid'], ['all', 'Everything']];
  return (
    <>
      <div className="top"><h1>Orders</h1><button className="btn ghost sm" onClick={load}>Refresh</button></div>
      <div className="chips">{tabs.map(([k, l]) => <button key={k} className={'chip' + (f === k ? ' on' : '')} onClick={() => setF(k)}>{l}</button>)}</div>
      <div className="tw"><table><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Placed</th></tr></thead>
        <tbody>
          {shown.map((o) => <tr key={o.id} className="click" onClick={() => setOpen(o)}>
            <td><b>{o.no}</b></td><td>{o.name}<div style={{ color: 'var(--muted)', fontSize: '.82rem' }}>{o.phone}{o.loggedIn ? ' · account' : ' · guest'}</div></td>
            <td>{o.items.reduce((a, i) => a + i.qty, 0)} pcs</td><td>{rupee(o.total)}</td><td><span className={'pill ' + o.status}>{STATUS[o.status] || o.status}</span></td><td>{when(o.createdAt)}</td>
          </tr>)}
          {!shown.length && <tr><td colSpan="6" style={{ color: 'var(--muted)' }}>No orders here.</td></tr>}
        </tbody></table></div>
      {open && <OrderPanel o={open} onClose={() => setOpen(null)} onSaved={() => { setOpen(null); say('Order updated'); load(); }} />}
      {toast}
    </>
  );
}

function OrderPanel({ o, onClose, onSaved }) {
  const [status, setStatus] = useState(o.status);
  const [tracking, setTracking] = useState(o.tracking || '');
  const [note, setNote] = useState(o.note || '');
  const [err, setErr] = useState('');
  const paid = !['pending_payment', 'payment_failed'].includes(o.status);
  const save = async () => { setErr(''); try { await call('/api/admin/orders/' + o.id, 'PUT', { status, tracking, note }); onSaved(); } catch (e) { setErr(e.message); } };
  return (
    <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="panel" style={{ width: 640 }}>
        <h2>Order {o.no} <span className={'pill ' + o.status} style={{ verticalAlign: 'middle', marginLeft: 8 }}>{STATUS[o.status] || o.status}</span></h2>
        <div className="sect"><h3>Customer</h3>
          <dl className="kv"><dt>Name</dt><dd>{o.name}</dd><dt>Mobile</dt><dd>{o.phone} · <a href={'https://wa.me/91' + o.phone} target="_blank" rel="noreferrer">WhatsApp</a> · <a href={'tel:' + o.phone}>Call</a></dd><dt>Address</dt><dd>{o.address}{o.city ? ', ' + o.city : ''} – {o.pincode}</dd><dt>Buying as</dt><dd>{o.loggedIn ? 'Logged-in customer' : 'Guest'}</dd></dl></div>
        <div className="sect"><h3>Items</h3>
          <table><tbody>{o.items.map((i, k) => <tr key={k}><td>{i.name}{i.colour ? <span style={{ color: 'var(--muted)' }}> · {i.colour}</span> : null}</td><td>× {i.qty}</td><td style={{ textAlign: 'right' }}>{rupee(i.price * i.qty)}</td></tr>)}
            <tr><td colSpan="2">Delivery</td><td style={{ textAlign: 'right' }}>{o.shipping ? rupee(o.shipping) : 'Free'}</td></tr>
            <tr><td colSpan="2"><b>Total</b></td><td style={{ textAlign: 'right' }}><b>{rupee(o.total)}</b></td></tr></tbody></table>
          <dl className="kv" style={{ marginTop: 14 }}><dt>Razorpay order</dt><dd>{o.razorpayOrderId || '—'}</dd><dt>Payment ID</dt><dd>{o.paymentId || '—'}</dd><dt>Paid at</dt><dd>{o.paidAt ? when(o.paidAt) : '—'}</dd></dl>
        </div>
        <div className="sect"><h3>Fulfilment</h3><div className="stack">
          <div className="field"><label>Status</label><select value={status} disabled={!paid && status !== 'cancelled'} onChange={(e) => setStatus(e.target.value)}>
            {paid ? ['new', 'processing', 'shipped', 'delivered', 'cancelled'].map((s) => <option key={s} value={s}>{STATUS[s]}</option>) : <><option value={o.status}>{STATUS[o.status]}</option><option value="cancelled">Cancelled</option></>}</select></div>
          <div className="field"><label>Tracking details</label><input type="text" value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="Courier name and tracking number" /></div>
          <div className="field"><label>Internal note</label><textarea value={note} onChange={(e) => setNote(e.target.value)} /></div>
        </div></div>
        <div className="err">{err}</div>
        <div className="row"><button className="btn" onClick={save}>Save changes</button><button className="btn ghost" onClick={onClose}>Close</button></div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ room sets */
const blankRoom = { name: '', price: '', points: ['', '', ''], image: '', bg: '#F3D5C8', active: true, sort: 0 };

function Rooms() {
  const [list, setList] = useState([]);
  const [edit, setEdit] = useState(null);
  const [toast, say] = useToast();
  const load = () => call('/api/admin/rooms').then(setList).catch(() => {});
  useEffect(() => { load(); }, []);
  const del = async (r) => {
    if (!confirm(`Delete the room set "${r.name}"?`)) return;
    await call('/api/admin/rooms/' + r.id, 'DELETE'); say('Room set deleted'); load();
  };
  return (
    <>
      <div className="top"><h1>Room sets</h1><button className="btn" onClick={() => setEdit({ ...blankRoom, sort: list.length })}>+ New room set</button></div>
      <p style={{ color: 'var(--muted)', marginTop: 0 }}>These appear in the "Choose the room" section of the website: the title, the points, the price and the picture shown in the frame.</p>
      <div className="tw"><table><thead><tr><th></th><th>Title</th><th>Price</th><th>Points</th><th>Order</th><th>Shown</th><th></th></tr></thead>
        <tbody>
          {list.map((r) => <tr key={r.id}>
            <td><div className="thumb" style={{ background: r.image ? undefined : r.bg || undefined }}>{r.image ? <img src={'/uploads/' + r.image} alt="" /> : null}</div></td>
            <td><b>{r.name}</b></td><td>{rupee(r.price)}</td><td>{r.points.length}</td><td>{r.sort}</td><td>{r.active ? 'Yes' : 'Hidden'}</td>
            <td style={{ textAlign: 'right' }}><div className="row" style={{ justifyContent: 'flex-end' }}><button className="btn ghost sm" onClick={() => setEdit({ ...r, points: r.points.length ? r.points : ['', '', ''] })}>Edit</button><button className="btn danger sm" onClick={() => del(r)}>Delete</button></div></td>
          </tr>)}
          {!list.length && <tr><td colSpan="7" style={{ color: 'var(--muted)' }}>No room sets yet. The Rooms section stays hidden on the website until you add one.</td></tr>}
        </tbody></table></div>
      {edit && <RoomForm room={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); say('Saved'); load(); }} />}
      {toast}
    </>
  );
}

function RoomForm({ room, onClose, onSaved }) {
  const [r, setR] = useState(room);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setR((x) => ({ ...x, [k]: v }));
  const save = async () => {
    setErr(''); setBusy(true);
    try {
      const payload = { ...r, points: r.points.filter((x) => x.trim()) };
      r.id ? await call('/api/admin/rooms/' + r.id, 'PUT', payload) : await call('/api/admin/rooms', 'POST', payload);
      onSaved();
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  return (
    <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="panel">
        <h2>{r.id ? 'Edit room set' : 'New room set'}</h2>
        <div className="sect"><h3>Details</h3><div className="stack">
          <div className="grid2">
            <div className="field"><label>Title *</label><input type="text" value={r.name} onChange={(e) => set('name', e.target.value)} placeholder="e.g. The salon" autoFocus /></div>
            <div className="field"><label>Price (₹) *</label><input type="number" min="0" value={r.price} onChange={(e) => set('price', e.target.value)} placeholder="6999" /></div>
          </div>
          <div className="field"><label>What is included (points, up to 8)</label>
            <div className="stack">{r.points.map((x, i) => <div className="row" key={i}>
              <input type="text" style={{ flex: 1 }} value={x} placeholder={['Three wall panels with ornamental corners', 'A pair of brass-tone sconces', 'An oval mirror frame'][i] || 'Another point'} onChange={(e) => set('points', r.points.map((y, j) => (j === i ? e.target.value : y)))} />
              <button className="btn danger sm" onClick={() => set('points', r.points.filter((_, j) => j !== i))}>Remove</button>
            </div>)}</div>
            {r.points.length < 8 && <button className="btn ghost sm" style={{ alignSelf: 'flex-start', marginTop: 8 }} onClick={() => set('points', [...r.points, ''])}>+ Add point</button>}
          </div>
          <div className="grid2">
            <div className="field"><label>Display order</label><input type="number" value={r.sort} onChange={(e) => set('sort', e.target.value)} /><small>Smaller numbers come first.</small></div>
            <div className="field"><label>Frame background colour</label><div className="row"><input type="color" value={r.bg || '#F3D5C8'} onChange={(e) => set('bg', e.target.value)} /><small>Shown behind the picture.</small></div></div>
          </div>
          <label className="row"><input type="checkbox" checked={r.active} onChange={(e) => set('active', e.target.checked)} /> Show this room on the website</label>
        </div></div>
        <div className="sect"><h3>Picture in the frame</h3>
          <div className="grid2">
            <div className="stack">
              {r.image
                ? <div className="imgs"><div className="im"><img src={'/uploads/' + r.image} alt="" /><button className="x" title="Remove" onClick={() => set('image', '')}>×</button></div></div>
                : <UploadZone onFiles={(f) => set('image', f[0])} label="Drag the room picture here, or click to choose" />}
              <small>Use a landscape picture, about 1200 × 920 px (roughly 4:3). It fills the frame.{!room.id || room.scene ? ' If you upload nothing, a built-in illustration is used.' : ''}</small>
            </div>
            <div className="preview"><span style={{ color: 'var(--muted)', fontSize: '.8rem' }}>PREVIEW</span>
              <div className="niche" style={{ background: r.bg, aspectRatio: '600/460', borderRadius: 12, overflow: 'hidden' }}>{r.image ? <img src={'/uploads/' + r.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ color: 'var(--muted)', fontSize: '.8rem', padding: 20, textAlign: 'center' }}>Your picture appears here</span>}</div>
              <b>{r.name || 'Room title'}</b><span style={{ color: 'var(--goldd)' }}>{r.price !== '' ? rupee(r.price) : ''}</span>
            </div>
          </div>
        </div>
        <div className="err">{err}</div>
        <div className="row"><button className="btn" disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save room set'}</button><button className="btn ghost" onClick={onClose}>Cancel</button></div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ settings */
function Settings() {
  const [s, setS] = useState(null);
  const [err, setErr] = useState('');
  const [toast, say] = useToast();
  useEffect(() => {
    call('/api/admin/settings').then(setS).catch(() => {});
  }, []);
  if (!s) return <p>Loading…</p>;
  const set = (k, v) => setS((x) => ({ ...x, [k]: v }));
  const save = async () => {
    setErr('');
    try {
      await call('/api/admin/settings', 'PUT', s);
      say('Settings saved');
      const d = await call('/api/admin/settings'); setS(d);
    } catch (e) { setErr(e.message); }
  };
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const T = (k, label, ph, type = 'text', hint) => <div className="field"><label>{label}</label><input type={type} value={s[k] || ''} placeholder={ph} onChange={(e) => set(k, e.target.value)} autoComplete="off" />{hint && <small>{hint}</small>}</div>;
  return (
    <>
      <div className="top"><h1>Settings</h1><button className="btn" onClick={save}>Save all settings</button></div>
      <div className="sect"><h3>Contact details shown on the website</h3><div className="stack">
        <div className="grid2">{T('phone', 'Phone number', '+91 98765 43210')}{T('whatsapp', 'WhatsApp number', '919876543210', 'text', 'Digits only, with country code. Used for the chat button and wa.me links.')}</div>
        <div className="grid2">{T('email', 'Email', 'hello@example.com', 'email')}{T('hours', 'Working hours', 'Mon–Sat, 10am–7pm')}</div>
        {T('address', 'Address', 'Shop / studio address')}
      </div></div>
      <div className="sect"><h3>Delivery charges</h3><div className="grid2">{T('shippingFee', 'Delivery charge (₹)', '0', 'number')}{T('freeShippingAbove', 'Free delivery above (₹)', '0', 'number', '0 means no free-delivery limit.')}</div></div>
      <div className="sect"><h3>Razorpay payment gateway</h3><div className="stack">
        <div className="grid2">{T('razorpayKeyId', 'Key ID', 'rzp_live_xxxxxxxx')}{T('razorpayKeySecret', 'Key secret', 'Paste to set or change', 'password', 'Saved keys are hidden. Leave as is to keep them.')}</div>
        {T('razorpayWebhookSecret', 'Webhook secret (optional)', 'Same secret you set in the Razorpay dashboard', 'password', `Webhook URL for the dashboard: ${origin}/api/razorpay/webhook  (events: payment.captured, order.paid)`)}
      </div></div>
      <div className="sect"><h3>WhatsApp OTP login (Meta WhatsApp Cloud API)</h3><div className="stack">
        <div className="grid2">{T('waPhoneId', 'Phone number ID', '1234567890')}{T('waToken', 'Permanent access token', 'Paste to set or change', 'password')}</div>
        <div className="grid2">{T('waTemplate', 'Authentication template name', 'login_otp', 'text', 'An approved "Authentication" template with one {{1}} variable for the code.')}{T('waLang', 'Template language', 'en')}</div>
        <label className="row"><input type="checkbox" checked={s.waButton !== '0'} onChange={(e) => set('waButton', e.target.checked ? '1' : '0')} /> Template has a "Copy code" button (standard authentication template)</label>
        <label className="row"><input type="checkbox" checked={s.otpDebug === '1'} onChange={(e) => set('otpDebug', e.target.checked ? '1' : '0')} /> Test mode: show the OTP on screen when WhatsApp is not configured (turn OFF in production)</label>
      </div></div>
      <div className="err">{err}</div>
      <button className="btn" onClick={save}>Save all settings</button>
      {toast}
    </>
  );
}

/* ------------------------------------------------------------------ shell */
export default function AdminApp() {
  const [auth, setAuth] = useState('loading');
  const [tab, setTab] = useState('dashboard');
  useEffect(() => {
    fetch('/api/admin/session').then((r) => setAuth(r.ok ? 'in' : 'out')).catch(() => setAuth('out'));
    const out = () => setAuth('out');
    window.addEventListener('mc-auth-out', out);
    return () => window.removeEventListener('mc-auth-out', out);
  }, []);
  if (auth === 'loading') return null;
  if (auth === 'out') return <Login onIn={() => setAuth('in')} />;
  const nav = [['dashboard', 'Dashboard'], ['orders', 'Orders'], ['products', 'Products'], ['categories', 'Categories'], ['rooms', 'Room sets'], ['settings', 'Settings']];
  const logout = async () => { await call('/api/admin/logout', 'POST'); setAuth('out'); };
  return (
    <div className="shell">
      <aside className="side">
        <div className="brand">Maison Corinth</div>
        {nav.map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
        <div className="sp" />
        <a className="nav" href="/" target="_blank" rel="noreferrer">View website ↗</a>
        <button onClick={logout}>Logout</button>
      </aside>
      <main className="main">
        {tab === 'dashboard' && <Dashboard go={setTab} />}
        {tab === 'orders' && <Orders />}
        {tab === 'products' && <Products />}
        {tab === 'categories' && <Categories />}
        {tab === 'rooms' && <Rooms />}
        {tab === 'settings' && <Settings />}
      </main>
    </div>
  );
}
