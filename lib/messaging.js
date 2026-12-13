// WhatsApp OTP through the Meta WhatsApp Cloud API (authentication template).
export async function sendWhatsappOtp(settings, phone, code) {
  const { waToken, waPhoneId, waTemplate, waLang, waButton } = settings;
  if (!waToken || !waPhoneId || !waTemplate) return { configured: false };
  const components = [{ type: 'body', parameters: [{ type: 'text', text: code }] }];
  // Authentication templates with a "Copy code" button need the code on the button too.
  if (waButton !== '0') components.push({ type: 'button', sub_type: 'url', index: '0', parameters: [{ type: 'text', text: code }] });
  const res = await fetch(`https://graph.facebook.com/v20.0/${encodeURIComponent(waPhoneId)}/messages`, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + waToken, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: '91' + phone,
      type: 'template',
      template: { name: waTemplate, language: { code: waLang || 'en' }, components },
    }),
  });
  if (!res.ok) {
    const t = await res.text().catch(() => '');
    console.error('[whatsapp] send failed', res.status, t.slice(0, 400));
    throw new Error('Could not send the WhatsApp message. Please try again.');
  }
  return { configured: true };
}

export async function razorpayRequest(settings, path, payload) {
  const auth = Buffer.from(settings.razorpayKeyId + ':' + settings.razorpayKeySecret).toString('base64');
  const res = await fetch('https://api.razorpay.com/v1' + path, {
    method: 'POST',
    headers: { Authorization: 'Basic ' + auth, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error('[razorpay]', res.status, JSON.stringify(data).slice(0, 400));
    throw new Error(data?.error?.description || 'Payment gateway error.');
  }
  return data;
}
