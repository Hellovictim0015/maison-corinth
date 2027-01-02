import { getSettings } from '@/lib/settings';
import { withSeo } from '@/lib/page-seo';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';

export const generateMetadata = () => withSeo('/privacy-policy', {
  title: 'Privacy policy',
  description: 'What information My Homi Deco collects, why, who it is shared with and how to contact us about it.',
  alternates: { canonical: '/privacy-policy' },
});

export default async function PrivacyPolicy() {
  let s = {};
  try { s = await getSettings(); } catch {}
  return (
    <article>
      <h1>Privacy policy</h1>
      <p className="muted">Last updated: 2 January 2027</p>
      <p>My Homi Deco is a brand of Purab Enterprises. This policy explains what we collect when you use {SITE_URL.replace(/^https?:\/\//, '')}, why we collect it and what choices you have.</p>

      <h2>What we collect</h2>
      <ul>
        <li><b>Account and order details:</b> your name, mobile number, delivery address, city, PIN code, and the items you order.</li>
        <li><b>Login codes:</b> your mobile number, to send you a one-time password.</li>
        <li><b>Payments:</b> payments are handled by Razorpay. We receive the order and payment reference numbers. We do not see or store your card number, UPI PIN or bank password.</li>
        <li><b>Messages:</b> what you send us through the enquiry form or WhatsApp.</li>
        <li><b>Use of the website:</b> which products are viewed or added to a cart, counted as totals, and technical details such as your IP address, used to keep the site secure.</li>
      </ul>
      <p>A photo of your wall that you use in the try-on tool stays on your own device. It is not uploaded to us.</p>

      <h2>Why we use it</h2>
      <ul>
        <li>To take, pack, deliver and support your orders, including returns and refunds.</li>
        <li>To log you in and answer your questions.</li>
        <li>To prevent misuse and to improve our products and website.</li>
        <li>To send you offers on WhatsApp or SMS. You can ask us to stop at any time.</li>
        <li>To meet legal, tax and accounting duties.</li>
      </ul>

      <h2>Who we share it with</h2>
      <p>We do not sell your personal information. We share only what is needed with the services that help us run the shop: the payment gateway (Razorpay), courier partners, WhatsApp and SMS providers, our hosting provider, and website analytics such as Google Analytics. We may also disclose information when the law requires it.</p>

      <h2>Cookies and browser storage</h2>
      <p>We use a cookie to keep you logged in, and your browser&rsquo;s storage to remember your cart. Google Analytics, when in use, sets its own cookies. You can clear or block these in your browser settings, but logging in may then stop working.</p>

      <h2>How long we keep it</h2>
      <p>We keep order records for as long as tax and accounting rules require, and other information only as long as we need it for the purposes above.</p>

      <h2>Your choices</h2>
      <p>You can see and update your details in your account. To ask for a copy, a correction or deletion of your information, or to stop offer messages, contact us. Some order records must be kept by law even after such a request.</p>

      <h2>Children</h2>
      <p>The shop is meant for adults. If you are under 18, please use it with a parent or guardian.</p>

      <h2>Changes</h2>
      <p>If this policy changes, the new version and date will be shown on this page.</p>

      <h2>Contact us</h2>
      <p>Purab Enterprises (My Homi Deco)</p>
      <ul>
        {s.email && <li>Email: <a href={'mailto:' + s.email}>{s.email}</a></li>}
        {s.phone && <li>Phone: <a href={'tel:' + s.phone.replace(/\s/g, '')}>{s.phone}</a></li>}
        {s.whatsapp && <li>WhatsApp: <a href={'https://wa.me/' + s.whatsapp}>{s.whatsapp}</a></li>}
        {s.address && <li>Address: {s.address}</li>}
        {!s.email && !s.phone && !s.whatsapp && !s.address && <li>Use the <a href="/#help">Help page</a> to send us a message.</li>}
      </ul>
    </article>
  );
}
