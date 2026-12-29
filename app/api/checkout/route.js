import { q } from '@/lib/db';
import { currentUserId, hit, clientIp } from '@/lib/auth';
import { getSettings, shippingFor } from '@/lib/settings';
import { razorpayRequest } from '@/lib/messaging';
import { json, body, str, int, uid, orderNo } from '@/lib/util';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  if (!hit('checkout:' + clientIp(req), 20, 600_000)) return json({ error: 'Too many attempts. Please wait a few minutes.' }, 429);
  const b = await body(req);
  const sh = b.shipping || {};
  const ship = { name: str(sh.name, 120), phone: str(sh.phone, 10), line: str(sh.line, 400), pin: str(sh.pin, 6), city: str(sh.city, 80) };
  if (ship.name.length < 2) return json({ error: 'Enter your name.' }, 400);
  if (!/^[6-9]\d{9}$/.test(ship.phone)) return json({ error: 'Enter a valid 10-digit mobile number.' }, 400);
  if (ship.line.length < 6) return json({ error: 'Enter your full address.' }, 400);
  if (!/^[1-9]\d{5}$/.test(ship.pin)) return json({ error: 'Enter a valid 6-digit PIN code.' }, 400);

  const s = await getSettings();
  if (!s.razorpayKeyId || !s.razorpayKeySecret) return json({ error: 'Online payment is not set up yet. Please contact us on WhatsApp to order.' }, 503);

  // price everything on the server; never trust prices sent by the browser
  const raw = Array.isArray(b.items) ? b.items.slice(0, 60) : [];
  if (!raw.length) return json({ error: 'Your cart is empty.' }, 400);
  const roomIds = [...new Set(raw.filter((i) => i.set).map((i) => str(i.set, 64)))];
  const rooms = roomIds.length ? await q('SELECT id,name,price,active FROM room_sets WHERE id IN (?)', [roomIds]) : [];
  const ids = [...new Set(raw.map((i) => str(i.pid, 64)).filter(Boolean))];
  const prods = ids.length ? await q('SELECT id,name,price,sizes,active FROM products WHERE id IN (?)', [ids]) : [];
  const items = [];
  for (const i of raw) {
    const qty = Math.min(99, Math.max(1, int(i.qty, 1)));
    if (i.set) {
      const r = rooms.find((x) => x.id === i.set);
      if (!r || !r.active) return json({ error: 'A room set in your cart is no longer available. Please remove it.' }, 400);
      items.push({ name: r.name + ' set', colour: '', price: r.price, qty });
    } else {
      const p = prods.find((x) => x.id === i.pid);
      if (!p || !p.active) return json({ error: 'An item in your cart is no longer available. Please remove it.' }, 400);
      const sizes = Array.isArray(p.sizes) ? p.sizes : [];
      const size = sizes.find((x) => x.name === str(i.size, 40));
      if (sizes.length && !size) return json({ error: `Please remove "${p.name}" from your cart and add it again with a size.` }, 400);
      const label = size ? ` (${size.name}${size.width ? `, ${size.width} × ${size.height} ${size.unit}` : ''})` : '';
      items.push({ pid: p.id, name: p.name + label, colour: str(i.colour, 40), price: size ? size.price : p.price, qty });
    }
  }
  const subtotal = items.reduce((a, x) => a + x.price * x.qty, 0);
  const shipping = shippingFor(s, subtotal);
  const total = subtotal + shipping;
  if (total < 1) return json({ error: 'Invalid order total.' }, 400);

  const id = uid();
  const userId = currentUserId();
  await q(
    'INSERT INTO orders (id,user_id,name,phone,address,pincode,city,items,subtotal,shipping,total,status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)',
    [id, userId, ship.name, ship.phone, ship.line, ship.pin, ship.city, JSON.stringify(items), subtotal, shipping, total, 'pending_payment'],
  );
  const [row] = await q('SELECT seq FROM orders WHERE id=?', [id]);
  const no = orderNo(row.seq);
  try {
    const rz = await razorpayRequest(s, '/orders', { amount: total * 100, currency: 'INR', receipt: no, notes: { orderId: id, customer: ship.name } });
    await q('UPDATE orders SET rzp_order_id=? WHERE id=?', [rz.id, id]);
    if (userId) await q('UPDATE users SET name=IF(name="",?,name), address=?, pincode=?, city=? WHERE id=?', [ship.name, ship.line, ship.pin, ship.city, userId]);
    return json({ orderId: id, orderNo: no, total, rzp: { key: s.razorpayKeyId, orderId: rz.id, amount: rz.amount, currency: rz.currency } });
  } catch (e) {
    await q("UPDATE orders SET status='payment_failed' WHERE id=?", [id]);
    return json({ error: e.message || 'Could not start the payment.' }, 502);
  }
}
