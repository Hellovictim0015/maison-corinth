export const metadata = {
  title: 'Maison Corinth | Ornamental 3D-printed wall mouldings',
  description: 'Classical 3D-printed wall mouldings, corners, arches, lights and props. Dress your wall by drag and drop, and order online.',
};

export default function StoreLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover" />
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,500&family=IBM+Plex+Mono:wght@400;500&family=Jost:wght@300;400;500&family=Marcellus&display=swap" />
        <link rel="stylesheet" href="/store-assets/store.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
