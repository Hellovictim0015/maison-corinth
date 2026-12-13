import { q } from './db';

export const DEFAULTS = {
  phone: '',
  whatsapp: '',
  email: '',
  address: '',
  hours: '',
  shippingFee: '0',
  freeShippingAbove: '0',
  roomSets: JSON.stringify({ 'The salon set': 6999, 'The boudoir set': 5999, 'The library set': 5499, 'The banquet hall set': 7999 }),
  razorpayKeyId: '',
  razorpayKeySecret: '',
  razorpayWebhookSecret: '',
  waToken: '',
  waPhoneId: '',
  waTemplate: '',
  waLang: 'en',
  waButton: '1',
  otpDebug: '0',
};

export const SECRET_KEYS = ['razorpayKeySecret', 'razorpayWebhookSecret', 'waToken'];

export async function getSettings() {
  const rows = await q("SELECT k,v FROM settings WHERE k <> 'seeded'");
  const out = { ...DEFAULTS };
  for (const r of rows) if (r.k in DEFAULTS) out[r.k] = r.v ?? '';
  // environment fallbacks for the payment keys
  if (!out.razorpayKeyId && process.env.RAZORPAY_KEY_ID) out.razorpayKeyId = process.env.RAZORPAY_KEY_ID;
  if (!out.razorpayKeySecret && process.env.RAZORPAY_KEY_SECRET) out.razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;
  return out;
}

export function roomSetsOf(s) {
  try {
    const o = JSON.parse(s.roomSets);
    return o && typeof o === 'object' ? o : {};
  } catch {
    return {};
  }
}

export function shippingFor(s, subtotal) {
  const fee = Math.max(0, parseInt(s.shippingFee, 10) || 0);
  const free = Math.max(0, parseInt(s.freeShippingAbove, 10) || 0);
  return free > 0 && subtotal >= free ? 0 : fee;
}

export function publicSettings(s) {
  return {
    phone: s.phone,
    whatsapp: s.whatsapp,
    email: s.email,
    address: s.address,
    hours: s.hours,
    shippingFee: parseInt(s.shippingFee, 10) || 0,
    freeShippingAbove: parseInt(s.freeShippingAbove, 10) || 0,
    roomSets: roomSetsOf(s),
    paymentsReady: !!(s.razorpayKeyId && s.razorpayKeySecret),
  };
}

export async function saveSettings(patch) {
  for (const [k, v] of Object.entries(patch)) {
    if (!(k in DEFAULTS)) continue;
    await q('INSERT INTO settings (k,v) VALUES (?,?) ON DUPLICATE KEY UPDATE v=VALUES(v)', [k, String(v ?? '')]);
  }
}
