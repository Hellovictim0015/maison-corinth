// Fast2SMS: approved WhatsApp templates, DLT SMS and quick SMS.
import { getKey } from './kit';

// numbers: 10-digit strings. text: the message (quick SMS) or the | separated template values.
export async function fast2sms({ route, messageId, senderId, text, numbers }) {
  const key = await getKey('FAST2SMS_API_KEY');
  if (!key) throw new Error('Add the Fast2SMS API key on the Marketing page.');
  let res;
  if (route === 'f2s_wa') {
    const params = new URLSearchParams({ authorization: key, message_id: messageId, numbers: numbers.join(',') });
    if (text) params.set('variables_values', text);
    res = await fetch(`https://www.fast2sms.com/dev/whatsapp?${params}`, { signal: AbortSignal.timeout(20000) });
  } else {
    const sms = route === 'f2s_dlt'
      ? { route: 'dlt', sender_id: senderId, message: messageId, ...(text ? { variables_values: text } : {}) }
      // Hindi and emoji need unicode
      : { route: 'q', message: text, language: /[^\x00-\x7F]/.test(text) ? 'unicode' : 'english' };
    res = await fetch('https://www.fast2sms.com/dev/bulkV2', {
      method: 'POST',
      headers: { authorization: key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...sms, numbers: numbers.join(','), flash: 0 }),
      signal: AbortSignal.timeout(20000),
    });
  }
  const data = await res.json().catch(() => ({}));
  if (res.ok && (data.return === true || data.status === true || data.success === true)) return;
  const message = Array.isArray(data.message) ? data.message.join(' ') : data.message;
  throw new Error(String(message || 'Fast2SMS error ' + res.status));
}

export const personalised = (text) => String(text).includes('{name}');
// "|" separates template values, so it cannot appear inside a name
export const fill = (text, name) => String(text).replaceAll('{name}', String(name || 'Customer').replaceAll('|', '/'));
