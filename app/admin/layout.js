import './admin.css';

export const metadata = { title: 'Admin | Maison Corinth', robots: { index: false, follow: false } };

export default function AdminLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500;600&family=Marcellus&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
