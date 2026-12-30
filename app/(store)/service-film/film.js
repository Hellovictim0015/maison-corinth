// The story, drawn in one 1200 x 750 picture and played with GSAP.
const SIZE = { rose:[244,244], sprig:[347,153], bird:[213,205], scroll:[316,258], leaf:[296,294], flower:[245,276] };
const DONE = { rose:'colour', flower:'colour', sprig:'gold', leaf:'gold', scroll:'gold', bird:'colour' };
export const STEPS = [
  ['This is your plain wall', 'An empty wall in your home.'],
  ['We mark the design', 'Light pencil lines, made for your wall size.'],
  ['We stick small parts, one by one', 'Borders first, then flowers, leaves and birds.'],
  ['We decorate the ceiling too', 'Small parts join into one big flower.'],
  ['We add colour and gold', 'White parts are painted by hand.'],
  ['Your royal wall is ready', 'Same room, new look.'],
];
const F = { x1:250, y1:232, x2:950, y2:540 };
const put = (n,x,y,w,r=0,fx=1,fy=1) => ({ n,x,y,w,r,fx,fy });
const twig = (x,y,w,deg,fy=1) => { const a=deg*Math.PI/180; return put('sprig', x+Math.cos(a)*w*.46, y+Math.sin(a)*w*.46, w, deg, 1, fy); };
// Left corner, bottom right corner, top right, bottom left: the order the worker follows
const LEFT = [twig(250,232,150,2),twig(250,236,130,88,-1),twig(258,238,140,34),twig(362,238,130,-3,-1),twig(254,336,105,94),twig(346,296,95,62,-1),twig(470,234,110,3),
  put('rose',252,234,62),put('rose',318,274,44),put('flower',386,236,40),put('rose',252,330,38),put('flower',362,346,34),put('rose',472,236,34),put('bird',520,292,66),
  twig(250,540,105,-4),twig(250,538,90,-86),put('rose',252,538,42)];
const RIGHT = [twig(950,232,120,178),twig(950,234,105,92),put('rose',948,234,48),put('flower',838,236,34),put('bird',790,284,54,0,-1),
  twig(950,540,140,182,-1),twig(950,536,125,-92),twig(944,534,110,214),twig(838,540,100,180),put('rose',948,538,58),put('rose',900,508,38),put('flower',838,540,36),put('rose',950,436,34)];
const ring = (n,k,r,w,turn,o=0) => Array.from({length:k},(_,i)=>{ const d=i*360/k+o,a=d*Math.PI/180; return put(n,Math.sin(a)*r,-Math.cos(a)*r,w,d+turn); });
const CEIL = [put('rose',0,0,96),...ring('leaf',10,92,92,-45),...ring('scroll',10,176,104,0),...ring('flower',10,232,48,0,18)];
const img = (p,src,cls) => { const h=p.w*SIZE[p.n][1]/SIZE[p.n][0]; return `<image class="${cls}" href="${src}" x="${-p.w/2}" y="${-h/2}" width="${p.w}" height="${h}"/>`; };
const piece = (p,base) => `<g class="pc" opacity="0"><g transform="translate(${p.x} ${p.y}) rotate(${p.r}) scale(${p.fx} ${p.fy})">${img(p,`${base}${p.n}-white.webp`,'wh')}${img(p,`${base}${p.n}-${DONE[p.n]}.webp`,'cl')}</g></g>`;
const bar = (x1,y1,x2,y2,c) => `<g class="bar ${c}"><path d="M${x1} ${y1}L${x2} ${y2}" stroke="#8f7d69" stroke-width="13"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="#fffdf9" stroke-width="10"/><path class="gl" d="M${x1} ${y1}L${x2} ${y2}" stroke="#c99a3e" stroke-width="10"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="#00000030" stroke-width="1.5"/></g>`;

export function createFilm(svg, gsap, { base = '/film/', onStep = () => {} } = {}) {
  const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches, phone = matchMedia('(max-width: 700px)');
  const { x1,y1,x2,y2 } = F, cx = (x1+x2)/2, cy = (y1+y2)/2;
  svg.innerHTML = `<defs><marker id="fa" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#a8741f"/></marker>
    <linearGradient id="fw" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f0ddd2"/><stop offset="1" stop-color="#e9d2c5"/></linearGradient></defs>
  <rect width="1200" height="750" fill="url(#fw)"/>
  <path d="M0 0H1200V176H0z" fill="#fbf6ec"/><path d="M0 0L90 176M1200 0L1110 176" stroke="#eadfcb" stroke-width="3"/>
  <path d="M0 176H1200v10H0z" fill="#fffdf8"/><path d="M0 186H1200v7H0z" fill="#dccdb6"/>
  <path d="M0 596H1200v26H0z" fill="#fffdf8"/><path d="M0 596H1200v4H0z" fill="#dccdb6"/>
  <path d="M0 622H1200V750H0z" fill="#c99f6e"/><path d="M0 652H1200M0 696H1200M200 622L110 750M440 622L400 750M760 622L800 750M1000 622L1090 750" stroke="#ad8252" stroke-width="2"/>
  <g transform="translate(600 90) scale(.9 .3)"><circle class="pen" r="128" pathLength="100"/><circle class="pen" r="254" pathLength="100"/><g class="roof">${CEIL.map(p=>piece(p,base)).join('')}</g></g>
  <g class="pencil"><path class="pen" pathLength="100" d="M${x1} ${y1}H${x2}V${y2}H${x1}z"/><path class="pen" pathLength="100" d="M${cx} ${y1}V${y2}"/><path class="pen" pathLength="100" d="M${x1} ${cy}H${x2}"/>
    <g class="dim" opacity="0"><path d="M${x1+6} 572H${x2-6}" stroke="#a8741f" stroke-width="3" marker-start="url(#fa)" marker-end="url(#fa)"/><path d="M986 ${y1+6}V${y2-6}" stroke="#a8741f" stroke-width="3" marker-start="url(#fa)" marker-end="url(#fa)"/>
    <g font-family="Jost,sans-serif" font-size="22" fill="#5d4212" text-anchor="middle"><rect x="545" y="556" width="110" height="32" rx="16" fill="#fff8e6"/><text x="600" y="579">Width</text><rect x="938" y="370" width="96" height="32" rx="16" fill="#fff8e6"/><text x="986" y="393">Height</text></g></g></g>
  ${bar(x1,y1,x2,y1,'t')}${bar(x1,y2,x2,y2,'b')}${bar(x1,y1,x1,y2,'l')}${bar(x2,y1,x2,y2,'r')}
  <g class="kit"><path d="M455 700l-60-6 40-40 330 0 60 44-80 14z" fill="#f4eee2"/><path d="M548 640h124v70H548z" fill="#c4935c"/><path d="M548 640l-30-26h126l28 26z" fill="#96683a"/><path d="M548 640l-30 22M672 640l30 20" stroke="#a5753f" stroke-width="9"/><path d="M598 640h24v70h-24z" fill="#dcb27c"/>
    <g transform="translate(570 632) rotate(-24)">${img(put('sprig',0,0,70),`${base}sprig-white.webp`,'')}</g><g transform="translate(618 628)">${img(put('rose',0,0,40),`${base}rose-white.webp`,'')}</g><g transform="translate(654 630) rotate(30)">${img(put('leaf',0,0,46),`${base}leaf-white.webp`,'')}</g>
    <path d="M740 672h40v38h-40z" fill="#fffdf8" stroke="#8f7d69" stroke-width="2"/><ellipse cx="760" cy="672" rx="20" ry="6" fill="#d9ae52" stroke="#8f7d69" stroke-width="2"/></g>
  ${[...LEFT,...RIGHT].map(p=>piece(p,base).replace('"pc"','"pc wall"')).join('')}
  <path class="arrow" fill="none" stroke="#a8741f" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 13" marker-end="url(#fa)" opacity="0"/>
  <g class="sofa" opacity="0"><ellipse cx="600" cy="716" rx="250" ry="13" fill="#00000028"/><path d="M412 690v24M788 690v24" stroke="#c29b4b" stroke-width="9"/><path d="M420 664V606q0-40 44-40h272q44 0 44 40v58z" fill="#17553f"/><path d="M600 568v90" stroke="#0f3f2f" stroke-width="3"/><rect x="420" y="640" width="360" height="54" rx="14" fill="#1e6c52"/><path d="M376 698v-64a28 28 0 0 1 56 0v64zM768 698v-64a28 28 0 0 1 56 0v64z" fill="#237a5d"/><rect x="466" y="600" width="58" height="52" rx="9" fill="#f3dc9f" transform="rotate(-9 495 626)"/></g>
  <g class="man"><path class="legs" stroke="#a5753f" stroke-width="11" stroke-linecap="round"/><path d="M-38 602H50M-32 556H42M-25 510H34M-18 464H26" stroke="#c4935c" stroke-width="9"/>
    <path d="M-20 556v-92h20l6 92zM6 556l2-92h22l-4 92z" fill="#4a4436"/><path d="M-24 552h26v12h-30zM4 552h26l4 12H4z" fill="#2b211a"/>
    <path d="M-30 476q-6-96 14-116 20-14 42 0 18 22 12 116z" fill="#1e6c52"/><path d="M-13 362L-20 474M23 362L30 474M-26 430H34" stroke="#f3dc9f" stroke-width="6"/>
    <path d="M-4 344h18v24H-4z" fill="#c98f68"/><ellipse cx="5" cy="326" rx="22" ry="25" fill="#2b1d16"/><circle cx="5" cy="298" r="12" fill="#2b1d16"/><path d="M-26 372q-20 44 -6 84" stroke="#185743" stroke-width="17" fill="none" stroke-linecap="round"/><circle cx="-31" cy="460" r="9" fill="#c98f68"/></g>
  <g class="armg"><path class="arm" stroke="#185743" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path class="fore" stroke="#c98f68" stroke-width="13" fill="none" stroke-linecap="round"/><circle class="palm" r="11" fill="#c98f68"/><g class="brush" opacity="0"><path d="M-3 0L-26-46" stroke="#8a5a2b" stroke-width="7" stroke-linecap="round"/><path d="M-38-74l20 6-6 24-14-6z" fill="#d9ae52"/></g></g>
  <g class="glue" opacity="0"><circle cx="600" cy="386" r="126" fill="#fffdf8" stroke="#c29b4b" stroke-width="4"/><circle cx="600" cy="386" r="116" fill="none" stroke="#d9c08a" stroke-width="1.5"/><g transform="translate(588 366)">${img(put('rose',0,0,136),`${base}rose-white.webp`,'')}<circle r="50" fill="#efe9df"/><path class="paste" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" d="M-30 -18q14-14 28 0t28 0M-32 4q15-14 31 0t31 0M-26 26q13-13 26 0t26 0" fill="none" stroke="#e0b75d" stroke-width="8" stroke-linecap="round"/></g><g class="gb"><path d="M0 0L52 62" stroke="#8a5a2b" stroke-width="12" stroke-linecap="round"/><path d="M-20-10L-6-22L16 6L4 16z" fill="#d9ae52"/><circle cx="50" cy="60" r="17" fill="#c98f68"/></g><rect x="504" y="462" width="192" height="36" rx="18" fill="#1e6c52"/><text x="600" y="486" text-anchor="middle" font-family="Jost,sans-serif" font-size="21" fill="#fff">Glue on the back</text></g>
  <g class="shine" opacity="0" fill="#fff6d8">${[[330,200],[930,260],[600,48],[270,440],[880,500],[480,280]].map(([x,y])=>`<path d="M${x} ${y-20}l5 15 15 5-15 5-5 15-5-15-15-5 15-5z"/>`).join('')}</g>`;

  const q = (s) => svg.querySelector(s), all = (s) => [...svg.querySelectorAll(s)];
  const man = { x:190, y:0, hx:234, hy:524 }, cam = { x:0 }, arrow = q('.arrow');
  const wall = all('.pc.wall'), roof = all('.roof .pc'), data = [...LEFT,...RIGHT];
  const paint = () => {
    const left = man.hx < man.x-4;
    q('.man').setAttribute('transform', left ? `translate(${man.x+10} ${man.y}) scale(-1 1)` : `translate(${man.x} ${man.y})`);
    const k=(216-man.y)/216; q('.legs').setAttribute('d',`M${-8-36*k} ${424+216*k}L-8 424M${20+38*k} ${424+216*k}L20 424`);
    const sx=man.x+(left?-14:24), sy=man.y+376, dx=man.hx-sx, dy=man.hy-sy, d=Math.hypot(dx,dy)||1, L=Math.max(150,d), bend=Math.sqrt(Math.max(0,(L/2)**2-(d/2)**2)), ex=sx+dx/2+dy/d*bend*(left?.7:-.7), ey=sy+dy/2+dx/d*bend*(left?-.7:.7);
    q('.arm').setAttribute('d',`M${sx} ${sy}L${ex} ${ey}`); q('.fore').setAttribute('d',`M${ex} ${ey}L${man.hx} ${man.hy}`);
    q('.palm').setAttribute('cx',man.hx); q('.palm').setAttribute('cy',man.hy); q('.brush').setAttribute('transform',`translate(${man.hx} ${man.hy})`);
    svg.setAttribute('viewBox', phone.matches ? `${130+cam.x} 0 600 750` : '0 0 1200 750');
  };
  all('.pen').forEach(p=>{ p.setAttribute('fill','none'); p.setAttribute('stroke','#7b6555'); p.setAttribute('stroke-width','2.4'); });
  const tl = gsap.timeline({ paused:true, onUpdate:() => { paint(); report(); } });
  const at = []; let shown = -1;
  const report = () => { const t=tl.time(); let i=0; at.forEach((a,k)=>{ if(t>=a-.01) i=k; }); const end=at[i+1]??tl.duration(); onStep(i, Math.min(1,(t-at[i])/(end-at[i])), i!==shown); shown=i; };
  const step = () => at.push(tl.duration());

  tl.set(all('.pen'),{attr:{'stroke-dasharray':'100','stroke-dashoffset':100}},0).set(all('.bar,.cl,.gl'),{opacity:0},0);
  step(); tl.to({}, {duration:1.8});
  // 2 pencil lines and measuring arrows
  step(); let t=tl.duration();
  tl.to(man,{hx:300,hy:240,duration:.6},t).to(all('.pencil .pen'),{attr:{'stroke-dashoffset':0},duration:1.5,stagger:.35,ease:'power1.inOut'},t+.2)
    .fromTo(q('.dim'),{opacity:0},{opacity:1,duration:.5},t+1.6).to(q('.dim'),{opacity:0,duration:.4},t+3.4);
  // 3 borders slide in, then parts fly from the box to the hand's spot
  step(); t=tl.duration();
  [['.t',-900,0],['.r',300,0],['.b',900,0],['.l',-320,0]].forEach(([c,x],i)=>tl.fromTo(q('.bar'+c),{x,opacity:1},{x:0,opacity:1,duration:.7,ease:'power3.out',immediateRender:false},t+i*.32));
  t+=1.7;
  tl.fromTo(q('.glue'),{opacity:0,scale:.7,svgOrigin:'600 386'},{opacity:1,scale:1,duration:.4,ease:'back.out(1.5)'},t).to(q('.paste'),{attr:{'stroke-dashoffset':0},duration:1.5,ease:'none'},t+.5)
    .fromTo(q('.gb'),{x:558,y:348},{keyframes:[{x:614,y:348},{x:556,y:370},{x:616,y:370},{x:562,y:392},{x:612,y:392}],duration:1.5,ease:'none'},t+.5).to(q('.glue'),{opacity:0,scale:.7,duration:.35},t+2.5);
  t+=2.7;
  const fly = (p,g,when,d) => { tl.set(g,{opacity:1},when).fromTo(g,{x:600-p.x,y:630-p.y,rotation:-60,scale:.7,svgOrigin:`${p.x} ${p.y}`},{x:0,y:0,rotation:0,scale:1.12,duration:d,ease:'power2.inOut',immediateRender:false},when).to(g,{scale:1,duration:.14},when+d); };
  const guide = (x,y,when,len) => { tl.set(arrow,{attr:{d:`M600 ${620}Q${(600+x)/2} ${y+40} ${x} ${y}`}},when).to(arrow,{opacity:1,duration:.2},when).fromTo(arrow,{attr:{'stroke-dashoffset':60}},{attr:{'stroke-dashoffset':0},duration:len,ease:'none',immediateRender:false},when).to(arrow,{opacity:0,duration:.25},when+len); };
  const team = (list,offset,first,gap,side) => { list.forEach((p,i)=>{ const g=wall[offset+i], w=i<3?gap*2.1:gap; fly(p,g,first,.62); tl.to(man,{hx:p.x,hy:p.y,duration:.3,ease:'power2.out'},first+.42); const mx=Math.max(120,Math.min(1080,p.x-side*70)); tl.to(man,{x:mx,duration:.45,ease:'power1.inOut'},first+.3); first+=w; }); return first+.5; };
  guide(290,270,t,2.4); let e=team(LEFT,0,t+.3,.34,1);
  tl.to(cam,{x:340,duration:1,ease:'power2.inOut'},e-.2).to(man,{x:1030,hx:985,hy:420,duration:.9,ease:'power1.inOut'},e-.2);
  guide(915,270,e+.7,2.2); e=team(RIGHT,LEFT.length,e+1,.32,-1);
  tl.to(all('.pencil .pen'),{opacity:0,duration:.4},e-.4);
  // 4 ceiling
  step(); t=tl.duration();
  tl.to(cam,{x:170,duration:.9,ease:'power2.inOut'},t).to(man,{x:330,y:-150,hx:400,hy:110,duration:.9,ease:'power2.inOut'},t).to(all('g[transform^="translate(600 90)"] > .pen'),{attr:{'stroke-dashoffset':0},duration:.8},t+.3);
  roof.forEach((g,i)=>{ const p=CEIL[i], w=t+1+i*.085; tl.set(g,{opacity:1},w).fromTo(g,{x:-p.x*.2,y:900,scale:.6,svgOrigin:`${p.x} ${p.y}`},{x:0,y:0,scale:1,duration:.6,ease:'back.out(1.3)',immediateRender:false},w); });
  tl.to(man,{hx:470,hy:80,duration:.5,yoyo:true,repeat:3},t+1).to(all('g[transform^="translate(600 90)"] > .pen'),{opacity:0,duration:.3},t+3.4);
  // 5 paint
  step(); t=tl.duration();
  tl.to(man,{x:220,y:0,hx:260,hy:300,duration:.7,ease:'power2.inOut'},t).to(q('.brush'),{opacity:1,duration:.2},t+.4).to(cam,{x:0,duration:.8,ease:'power2.inOut'},t);
  tl.to(man,{x:1000,duration:3.2,ease:'none'},t+.9).to(man,{hx:1000,duration:3.2,ease:'none'},t+.9).to(man,{hy:430,duration:.4,yoyo:true,repeat:7,ease:'sine.inOut'},t+.9).to(cam,{x:340,duration:2.6,ease:'none'},t+1.4);
  const when = (x) => t+.9+Math.max(0,Math.min(1,(x-200)/800))*3.1;
  wall.forEach((g,i)=>tl.to(g.querySelector('.cl'),{opacity:1,duration:.45},when(data[i].x)).to(g.querySelector('.wh'),{opacity:0,duration:.2},when(data[i].x)+.4));
  roof.forEach((g,i)=>tl.to(g.querySelector('.cl'),{opacity:1,duration:.45},when(600+CEIL[i].x)).to(g.querySelector('.wh'),{opacity:0,duration:.2},when(600+CEIL[i].x)+.4));
  tl.to(all('.gl'),{opacity:1,duration:1.4,stagger:.3},t+1.2);
  // 6 ready
  step(); t=tl.duration();
  tl.to(man,{x:1420,hx:1450,hy:470,duration:1,ease:'power2.in'},t).to(q('.kit'),{y:220,opacity:0,duration:.7,ease:'power2.in'},t).to(cam,{x:40,duration:3,ease:'power1.inOut'},t+.3)
    .fromTo(q('.sofa'),{y:120,opacity:0},{y:0,opacity:1,duration:.8,ease:'power3.out',immediateRender:false},t+.8).fromTo(all('.shine path'),{scale:0,transformOrigin:'50% 50%'},{scale:1,duration:.45,stagger:.18,yoyo:true,repeat:3,immediateRender:false},t+1.5).set(q('.shine'),{opacity:1},t+1.4).to({}, {duration:3});
  tl.eventCallback('onComplete',()=>{ if(!quiet) gsap.delayedCall(.6,()=>tl.restart()); });
  phone.addEventListener('change',paint);
  tl.timeScale(1.2).progress(quiet?1:0); paint(); report();
  return { play(){ if(!quiet) tl.play(); }, pause(){ tl.pause(); }, goTo(i){ tl.time(at[i]+.02); if(!quiet) tl.play(); else if(at[i+1]) tl.time(at[i+1]-.05); }, get paused(){ return tl.paused(); }, get duration(){ return tl.duration(); }, seek(s){ tl.pause().time(s); }, marks: at,
    destroy(){ tl.kill(); gsap.killTweensOf(tl); phone.removeEventListener('change',paint); } };
}
