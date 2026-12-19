'use client';
import { useEffect } from 'react';

const THREE = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
const GSAP = 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js';

function load(src) {
  return new Promise((resolve) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false); // the store still works without 3D / animation libraries
    document.body.appendChild(s);
  });
}

export default function StoreClient({ html, data, initialHash }) {
  useEffect(() => {
    if (window.__mcBooted) return;
    window.__mcBooted = true;
    window.__STORE__ = data;
    // a real product URL (/product/<slug>) opens straight on that product
    if (initialHash && !window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search + '#' + initialHash);
    (async () => {
      await load(THREE);
      await load(GSAP);
      await load('/store-assets/app.js?v=' + Date.now().toString(36));
    })();
  }, [data]);
  return <div id="store-root" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />;
}
