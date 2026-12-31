import { SITE_URL, BRAND, TITLE, DESC, KEYWORDS } from '@/lib/site';
import { getKey } from '@/lib/kit';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: '%s | ' + BRAND },
  description: DESC,
  keywords: KEYWORDS,
  applicationName: BRAND,
  authors: [{ name: BRAND }],
  creator: BRAND,
  category: 'Home decor',
  alternates: { canonical: '/' },
  formatDetection: { telephone: false },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
  openGraph: { type: 'website', siteName: BRAND, locale: 'en_IN', url: '/', title: TITLE, description: DESC },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESC },
};

export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#C29B4B' };

export default async function StoreLayout({ children }) {
  // Google Analytics tag, once a measurement ID is saved under Admin -> API keys
  let ga = '';
  try { ga = await getKey('GA_MEASUREMENT_ID'); } catch {}
  if (!/^G-[A-Z0-9]+$/.test(ga)) ga = '';
  return (
    <html lang="en-IN">
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,500&family=IBM+Plex+Mono:wght@400;500&family=Jost:wght@300;400;500&family=Marcellus&display=swap" />
        <link rel="stylesheet" href="/store-assets/store.css" />
        {ga && <script async src={'https://www.googletagmanager.com/gtag/js?id=' + ga} />}
        {ga && <script dangerouslySetInnerHTML={{ __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga}')` }} />}
      </head>
      <body>{children}</body>
    </html>
  );
}
