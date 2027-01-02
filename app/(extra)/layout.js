import './extra.css';
import { SITE_URL, BRAND } from '@/lib/site';

export const metadata = { metadataBase: new URL(SITE_URL), title: { default: BRAND, template: '%s | ' + BRAND } };
export const viewport = { width: 'device-width', initialScale: 1 };

export default function ExtraLayout({ children }) {
  return (
    <html lang="en-IN">
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500;600&family=Marcellus&display=swap" /></head>
      <body>
        <header className="xhead"><a href="/"><img src="/store-assets/logo.webp" alt="My Homi Deco" width="54" height="54" /></a><a href="/#shop">Shop</a><a href="/blog">Blog</a><a href="/#help">Contact</a></header>
        <main className="xmain">{children}</main>
        <footer className="xfoot">© Myhomideco is a brand of Purab Enterprises. <a href="/privacy-policy">Privacy policy</a></footer>
      </body>
    </html>
  );
}
