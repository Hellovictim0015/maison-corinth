import { unsubscribe } from '@/lib/growth';
export const dynamic = 'force-dynamic';

const html = (body) => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Unsubscribe</title><body style="font:16px/1.6 system-ui;max-width:420px;margin:15vh auto;padding:0 20px;text-align:center">${body}`, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });

// A link only shows the button (mail scanners open links); the POST unsubscribes.
export async function GET() {
  return html('<h1>Stop our emails?</h1><form method="post"><button style="font:inherit;padding:10px 24px">Unsubscribe</button></form>');
}
export async function POST(_req, { params }) {
  return html((await unsubscribe(params.token)) ? '<h1>Done</h1><p>You will not get more emails from us.</p>' : '<p>This link is not valid.</p>');
}
