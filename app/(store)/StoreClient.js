'use client';
import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import ServiceFilm from './service-film/ServiceFilm';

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
  const [filmSlot, setFilmSlot] = useState(null);
  // memoised so that mounting the film never rewrites the storefront markup
  const root = useMemo(() => <div id="store-root" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />, [html]);
  useEffect(() => {
    if (window.__mcBooted) return;
    window.__mcBooted = true;
    window.__STORE__ = data;
    // a real product URL (/product/<slug>) opens straight on that product
    if (initialHash && !window.location.hash) window.history.replaceState(null, '', window.location.pathname + window.location.search + '#' + initialHash);
    (async () => {
      await load(THREE);
      if (await load(GSAP)) setFilmSlot(document.getElementById('wc-film-slot'));
      await load('/store-assets/app.js?v=' + Date.now().toString(36));
    })();
  }, [data]);
  return (
    <>
      {root}
      {filmSlot && createPortal(<ServiceFilm />, filmSlot)}
    </>
  );
}
