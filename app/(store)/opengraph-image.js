import { ImageResponse } from 'next/og';

export const alt = 'Maison Corinth: decorative wall mouldings, corners and ornaments';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 90, background: 'linear-gradient(135deg,#FDFAF3,#F3E1B3)', color: '#43362A', fontFamily: 'serif', border: '14px solid #C29B4B' }}>
        <div style={{ fontSize: 30, letterSpacing: 10, color: '#8A6A24', textTransform: 'uppercase' }}>Maison Corinth</div>
        <div style={{ fontSize: 88, lineHeight: 1.05, marginTop: 28, display: 'flex', flexWrap: 'wrap' }}>Dress your walls in timeless detail.</div>
        <div style={{ fontSize: 34, marginTop: 34, color: '#7A6A56' }}>Wall mouldings · Ornamental corners · Gold finishes</div>
      </div>
    ),
    size,
  );
}
