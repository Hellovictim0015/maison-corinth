'use client';
import { useCallback, useRef, useState } from 'react';

export const rupee = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
export const when = (d) => (d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
export const STATUS = { new: 'New', processing: 'Processing', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled', pending_payment: 'Awaiting payment', payment_failed: 'Payment failed' };

export async function call(url, method = 'GET', data) {
  const res = await fetch(url, { method, headers: data ? { 'Content-Type': 'application/json' } : undefined, body: data ? JSON.stringify(data) : undefined });
  let j = {};
  try { j = await res.json(); } catch {}
  if (res.status === 401 && !url.includes('/login')) window.dispatchEvent(new Event('mc-auth-out'));
  if (!res.ok) throw new Error(j.error || 'Request failed');
  return j;
}

export function useToast() {
  const [msg, setMsg] = useState('');
  const t = useRef();
  const show = useCallback((m) => { setMsg(m); clearTimeout(t.current); t.current = setTimeout(() => setMsg(''), 2600); }, []);
  return [msg ? <div className="toast" role="status">{msg}</div> : null, show];
}
