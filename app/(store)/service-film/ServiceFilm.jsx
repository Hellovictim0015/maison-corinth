'use client';
import { useEffect, useRef, useState } from 'react';
import { createFilm, STEPS } from './film.js';
import { TEXT, VIDEOS } from './content.js';
import './film.css';

export default function ServiceFilm() {
  const svg = useRef(null), bars = useRef(null), film = useRef(null), stopped = useRef(false);
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const gsap = window.gsap; // already loaded by StoreClient
    const f = (film.current = createFilm(svg.current, gsap, {
      base: '/film/',
      onStep(i, p, changed) {
        bars.current?.querySelectorAll('i').forEach((b, k) => b.style.setProperty('--p', k < i ? 1 : k === i ? p : 0));
        if (changed) setStep(i);
      },
    }));
    const io = new IntersectionObserver(([e]) => (e.isIntersecting && !stopped.current ? f.play() : f.pause()), { threshold: 0.35 });
    io.observe(svg.current);
    return () => { io.disconnect(); f.destroy(); };
  }, []);

  const toggle = () => { stopped.current = !stopped.current; setPaused(stopped.current); stopped.current ? film.current.pause() : film.current.play(); };
  const jump = (i) => { stopped.current = false; setPaused(false); film.current.goTo(i); };

  return (
    <section className="fm" id="wc-film">
      <div className="fm-in">
        <h2>{TEXT.title[0]} <em>{TEXT.title[1]}</em></h2>
        <p className="fm-intro">{TEXT.intro}</p>
        <div className="fm-frame">
          <svg ref={svg} viewBox="0 0 1200 750" role="img" aria-label="Animation: a worker turns a plain wall into a decorated royal wall, part by part" />
          <div className="fm-say">
            <div><b>{STEPS[step][0]}</b><span>{STEPS[step][1]}</span></div>
            <button className="fm-play" type="button" onClick={toggle} aria-label={paused ? 'Play' : 'Pause'}>{paused ? '▶' : '❚❚'}</button>
          </div>
          <ol className="fm-bars" ref={bars}>{STEPS.map(([t], i) => (<li key={t}><button type="button" aria-label={t} onClick={() => jump(i)}><i /></button></li>))}</ol>
        </div>
        <div className="fm-cta"><a href={TEXT.link} target="_blank" rel="noopener">{TEXT.button}</a></div>
        {VIDEOS.length > 0 && (
          <div className="fm-work">
            <h2>{TEXT.work[0]} <em>{TEXT.work[1]}</em></h2>
            <ul className="fm-vids" tabIndex={0} aria-label="Videos of our previous work">
              {VIDEOS.map((v) => (<li key={v.src}><video src={v.src} poster={v.poster} muted loop playsInline controls preload="none" aria-label={v.label} /></li>))}
            </ul>
          </div>)}
      </div>
    </section>
  );
}
