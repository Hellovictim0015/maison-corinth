(function(){
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(pointer: fine)').matches;
const hasG=()=>!!window.gsap&&!calm;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const rupee=n=>'₹'+n.toLocaleString('en-IN');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- catalogue ---------- */
const ICON={
 corner:'M10 10H90C88 24 70 26 66 16C64 10 72 8 74 13M10 10V90C24 88 26 70 16 66C10 64 8 72 13 74M18 18C48 18 62 34 62 46C62 60 44 60 44 48M18 18C18 48 34 62 46 62C60 62 60 44 48 44M18 18L54 54',
 arch:'M8 82C8 36 30 14 50 14S92 36 92 82M20 82C20 44 36 27 50 27S80 44 80 82M8 82H20M80 82H92M14 62l11 1M18 46l10 5M28 31l8 8M50 14V27M72 31l-8 8M82 46l-10 5M86 62l-11 1',
 sconce:'M50 92V62C50 52 28 56 24 40M50 62C50 52 72 56 76 40M17 40H31M69 40H83M20 40V22H28V40M72 40V22H80V40M24 16c-5-5 0-8 0-12c0 4 5 7 0 12M76 16c-5-5 0-8 0-12c0 4 5 7 0 12M40 92H60M50 62C44 48 56 44 50 32',
 urn:'M34 14H66M38 14C38 30 18 34 24 54C28 70 44 70 44 78H56C56 70 72 70 76 54C82 34 62 30 62 14M36 88H64M44 78L36 88M56 78L64 88M26 44H74M30 56q10 8 20 0t20 0',
 gildkit:'M62 10C84 18 82 40 62 52L38 78L26 90L18 82L30 70L54 46C48 28 52 16 62 10zM62 22c8 6 8 14 0 20M12 52a14 14 0 1 0 1 0M12 66h1M70 66h18v22H70zM74 66V58h10v8'
};
const iconSvg=k=>'<svg viewBox="0 0 100 100" aria-hidden="true"><path d="'+(ICON[k]||ICON.arch)+'"/></svg>';
const DATA=window.__STORE__||{products:[],categories:[],settings:{},user:null};
const SET=DATA.settings||{};
const STYLE3D={acanthus:{k:'corner',s:0},palmette:{k:'corner',s:1},ribbon:{k:'corner',s:2},arch:{k:'arch'},urn:{k:'urn'}};
const catName=id=>{const c=DATA.categories.find(x=>x.id===id);return c?c.name:''};
const P=DATA.products.map(p=>{const st=STYLE3D[p.style]||{};const o={id:p.id,n:p.name,s0:p.shortName||p.name,c:catName(p.categoryId),k:st.k||'custom',p:p.price,mrp:p.mrp,tag:p.tag,d:p.description,spec:p.specs||[],img:p.images&&p.images[0]?'/uploads/'+p.images[0]:'',imgs:(p.images||[]).map(f=>'/uploads/'+f),bg:p.bg,bg2:p.bg2,colors:(p.colors||[]).map(c=>({n:c.name,hex:c.hex,img:c.image?'/uploads/'+c.image:''})),style3d:!!st.k};if('s' in st)o.s=st.s;return o});
/* the wall designer always needs its five built-in pieces, even if hidden from the shop */
[{id:'acanthus',n:'Acanthus corner, set of 4',s0:'Acanthus corner',k:'corner',s:0,p:649},{id:'palmette',n:'Palmette corner, set of 4',s0:'Palmette corner',k:'corner',s:1,p:699},{id:'ribbon',n:'Ribbon corner, set of 4',s0:'Ribbon corner',k:'corner',s:2,p:549},{id:'arch',n:'Curved arch moulding',s0:'Curved arch',k:'arch',p:899},{id:'urn',n:'Classical urn',s0:'Classical urn',k:'urn',p:999}].forEach(b=>{if(!P.find(x=>x.id===b.id))P.push(Object.assign({hidden:true,style3d:true,spec:[],colors:[],imgs:[],d:''},b))});
const HOME=['acanthus','palmette','ribbon','arch','urn'];
const byId=id=>P.find(x=>x.id===id);
const CATS=['All',...DATA.categories.map(c=>c.name)];
const FIN=[{n:'Antique gold',hex:'#d9ae56',col:0xd3a64e,m:1,r:.3},{n:'Ivory plaster',hex:'#efe9da',col:0xefe7d6,m:.02,r:.55},{n:'Sage patina',hex:'#93c3aa',col:0x86bba0,m:.55,r:.38},{n:'Rose gold',hex:'#e6ab96',col:0xe3a591,m:1,r:.28}];
const PAINT=[['Blush','#F4DED4'],['Cream','#F6EDD7'],['Sage','#D9E6D9'],['Sky','#DCE8EF']];
let thumb=()=>null;
const colorsOf=it=>it.style3d?FIN.map(f=>({n:f.n,hex:f.hex})):(it.colors||[]);
const bgOf=it=>it.bg?(it.bg2?'linear-gradient(160deg,'+it.bg+','+it.bg2+')':'radial-gradient(circle at 50% 38%,#fff,'+it.bg+' 82%)'):'';
const pic3=(it,f=0,view='card')=>{const u=thumb(it,f,view);return u?'<img src="'+u+'" alt="'+esc(it.n)+'" loading="lazy" decoding="async" draggable="false">':iconSvg(ICON[it.id]?it.id:it.k)};
const picture=(it,f=0,view='card')=>{if(it.img){const c=colorsOf(it)[f];return '<img src="'+((c&&c.img)||it.img)+'" alt="'+esc(it.n)+'" loading="lazy" decoding="async" draggable="false">'}return pic3(it,f,view)};

/* ---------- toast, cart ---------- */
let toastT=0;
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2200)}
let trunk=[];
try{const v=JSON.parse(localStorage.getItem('mc-trunk'));if(Array.isArray(v))trunk=v.filter(x=>x&&typeof x.key==='string'&&x.qty>0)}catch(e){}
const drawer=$('#drawer'),scrim=$('#scrim');
const total=()=>trunk.reduce((a,x)=>a+x.price*x.qty,0);
const count=()=>trunk.reduce((a,x)=>a+x.qty,0);
const itemOf=x=>byId(x.pid)||{k:'arch'};
const shipFee=()=>{const f=SET.shippingFee||0,fr=SET.freeShippingAbove||0;return fr>0&&total()>=fr?0:f};
const grand=()=>total()+shipFee();
const shipTxt=()=>shipFee()?rupee(shipFee()):'Free';
function renderTrunk(){
  try{localStorage.setItem('mc-trunk',JSON.stringify(trunk))}catch(e){}
  const ul=$('#items');
  ul.innerHTML=trunk.map((x,i)=>'<li><span class="mini">'+picture(itemOf(x),x.finish||0)+'</span><div><b>'+esc(x.name)+'</b><div class="qty"><button data-a="m" data-i="'+i+'" aria-label="One fewer">−</button><output>'+x.qty+'</output><button data-a="p" data-i="'+i+'" aria-label="One more">+</button><button class="rm" data-a="r" data-i="'+i+'">Remove</button></div></div><span class="price">'+rupee(x.price*x.qty)+'</span></li>').join('');
  $('#count').textContent=count();$('#empty').hidden=count()>0;$('#dTotal').textContent=rupee(total());
  $$('[data-summary]').forEach(el=>el.innerHTML='<h2>Summary</h2><dl><dt>Pieces ('+count()+')</dt><dd>'+rupee(total())+'</dd><dt>Delivery</dt><dd>'+shipTxt()+'</dd><dt>Taxes</dt><dd>Included</dd><dt class="total">Total</dt><dd class="total">'+rupee(grand())+'</dd></dl>');
  renderCart();
}
$('#items').addEventListener('click',e=>{const b=e.target.closest('button[data-a]');if(!b)return;const x=trunk[+b.dataset.i];if(!x)return;const a=b.dataset.a;if(a==='m')x.qty=Math.max(1,x.qty-1);if(a==='p')x.qty=Math.min(99,x.qty+1);if(a==='r')trunk=trunk.filter(y=>y!==x);renderTrunk()});
function bump(){const b=$('#openCart');b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')}
function add(key,name,price,qty,from,meta,quiet){
  const f=trunk.find(x=>x.key===key);if(f)f.qty=Math.min(99,f.qty+qty);else trunk.push(Object.assign({key,name,price,qty},meta));
  const fly=()=>{bump()};
  if(window.gsap&&!calm&&from){
    const a=from.getBoundingClientRect(),b=$('#openCart').getBoundingClientRect(),d=document.createElement('div');
    d.className='flyer';document.body.append(d);gsap.set(d,{left:a.left+a.width/2,top:a.top});
    gsap.to(d,{left:b.left+b.width/2,duration:.8,ease:'power1.in'});
    gsap.to(d,{top:b.top+14,duration:.8,ease:'back.in(1.6)',onComplete:()=>{d.remove();fly()}});
  }else fly();
  renderTrunk();
  if(!quiet)toast('Added: '+name);
}
const addProduct=(it,qty,from,fin)=>{const cs=colorsOf(it);if(fin==null&&cs.length)fin=0;if(fin==null||!cs[fin])return add(it.id,it.n,it.p,qty,from,{pid:it.id});return add(it.id+'-'+fin,it.n+', '+cs[fin].n.toLowerCase(),it.p,qty,from,{pid:it.id,finish:fin,colour:cs[fin].n})};

function renderCart(){
  const box=$('#cartBody');if(!box)return;
  if(!trunk.length){box.innerHTML='<div class="empty"><h2>Your cart is empty</h2><p>Add a corner set to begin your first panel.</p><a class="btn" href="#shop">Browse the gallery</a></div>';
    return}
  box.innerHTML='<div class="split"><div id="lines"></div><div class="slab" id="cartSum"></div></div>';
  trunk.forEach(x=>{
    const it=itemOf(x);const row=document.createElement('div');row.className='line-item';
    row.innerHTML='<span class="niche">'+picture(it,x.finish||0)+'</span><div><h3></h3><div class="stepper"><button aria-label="One fewer">−</button><output>'+x.qty+'</output><button aria-label="One more">+</button></div><button class="link">Remove</button></div><span class="price">'+rupee(x.price*x.qty)+'</span>';
    row.querySelector('h3').textContent=x.name;
    const [m,pl,rm]=row.querySelectorAll('button');
    m.onclick=()=>{x.qty=Math.max(1,x.qty-1);renderTrunk()};pl.onclick=()=>{x.qty=Math.min(99,x.qty+1);renderTrunk()};
    rm.onclick=()=>{const go=()=>{trunk=trunk.filter(y=>y!==x);renderTrunk()};window.gsap&&!calm?gsap.to(row,{x:-60,opacity:0,duration:.35,onComplete:go}):go()};
    $('#lines').append(row);
  });
  $('#cartSum').innerHTML='<h2>Summary</h2><dl><dt>Pieces ('+count()+')</dt><dd>'+rupee(total())+'</dd><dt>Delivery</dt><dd>'+shipTxt()+'</dd><dt>Taxes</dt><dd>Included</dd><dt class="total">Total</dt><dd class="total">'+rupee(grand())+'</dd></dl><a class="btn" href="#checkout">Proceed to delivery</a>';
}

/* ---------- shop + product pages ---------- */
let filter='All';
const priceHtml=it=>rupee(it.p)+(it.mrp&&it.mrp>it.p?' <s class="mrp">'+rupee(it.mrp)+'</s>':'');
function renderShop(){
  const f=$('#filters');f.textContent='';
  CATS.forEach(c=>{const b=document.createElement('button');b.className='chip';b.textContent=c;b.setAttribute('aria-pressed',c===filter);b.onclick=()=>{filter=c;renderShop();if(window.gsap&&!calm)gsap.from('#grid .card',{y:40,opacity:0,stagger:.07,duration:.6})};f.append(b)});
  const g=$('#grid');g.textContent='';
  const list=P.filter(p=>!p.hidden&&(filter==='All'||p.c===filter));
  if(!list.length){g.innerHTML='<p style="grid-column:1/-1;color:var(--muted)">No pieces in this category yet.</p>';return}
  list.forEach((it,i)=>{const d=document.createElement('article');d.className='card';const bg=bgOf(it);
    d.innerHTML='<a class="niche'+(i%2&&!bg?' green':'')+'"'+(bg?' style="background:'+bg+'"':'')+' href="#product-'+it.id+'" aria-label="'+esc(it.n)+'">'+picture(it)+'</a><h3><a href="#product-'+it.id+'">'+esc(it.n)+'</a></h3><span class="price">'+priceHtml(it)+'</span><button class="btn">Add to cart</button>';
    d.querySelector('button').onclick=e=>addProduct(it,1,e.currentTarget);g.append(d)});
}
function renderProduct(id){
  const it=byId(id)||P.find(x=>!x.hidden)||P[0];if(!it)return;let q=1,fin=0;const cs=colorsOf(it),bg=bgOf(it);
  const imgs=it.imgs&&it.imgs.length?it.imgs:[];
  document.title=it.n+' | Maison Corinth';
  $('#pdp').innerHTML='<a class="back" href="#shop">Back to the gallery</a><div class="pdp"><div><div class="niche" id="pdpNiche"'+(bg?' style="background:'+bg+'"':'')+'>'+picture(it,0)+'</div>'+(imgs.length>1?'<div class="thumbs" id="pdpThumbs">'+imgs.map((u,i)=>'<button type="button" aria-pressed="'+(i===0)+'" data-u="'+u+'"><img src="'+u+'" alt="'+esc(it.n)+' view '+(i+1)+'" loading="lazy"></button>').join('')+'</div>':'')+'</div><div>'+(it.c?'<span class="eyebrow">'+esc(it.c)+'</span>':'')+'<h1 style="font-size:clamp(2rem,4vw,3rem)">'+esc(it.n)+'</h1><p style="margin:14px 0;color:var(--muted);white-space:pre-line">'+esc(it.d||'')+'</p><div class="price" style="font-size:1.8rem">'+priceHtml(it)+'</div>'+(it.spec&&it.spec.length?'<ul class="spec" style="margin-top:14px">'+it.spec.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>':'')+(cs.length?'<div class="opt"><span>Colour: <b id="pdpCol">'+esc(cs[0].n)+'</b></span><div class="fins" id="pdpFins">'+cs.map((c,i)=>'<button class="sw" aria-label="'+esc(c.n)+'" aria-pressed="'+(i===0)+'" style="background:'+esc(c.hex)+'"></button>').join('')+'</div></div>':'')+'<div class="opt"><span>Quantity</span><div class="stepper"><button aria-label="One fewer">−</button><output>1</output><button aria-label="One more">+</button></div></div><div class="row" style="margin:28px 0"><button class="btn magnet" id="pdpAdd">Add to cart</button><button class="btn ghost" id="pdpTry" type="button">Try it on a wall</button></div><div class="facts"><div class="fact"><h3>Fixing</h3><p>Clean and dry the wall, apply a strong construction adhesive on the back of the piece, press for 30 seconds and let it cure for 24 hours.</p></div><div class="fact"><h3>Delivery and returns</h3><p>We dispatch within 3 to 5 working days. If a piece arrives damaged, send us photos on WhatsApp within 48 hours.</p></div></div><ul class="trust"><li><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/></svg><b>Fast delivery</b><span>Dispatched in 3 to 5 working days</span></li><li><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg><b>Easy returns</b><span>Damaged on arrival? Reported within 48 hours</span></li><li><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg><b>Secure payment</b><span>Safe online payment through Razorpay</span></li><li><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.5 5.5L20 9.3l-4 4 1 5.7-5-2.8-5 2.8 1-5.7-4-4 5.5-.8z"/></svg><b>Handcrafted finish</b><span>Cleaned by hand and checked piece by piece</span></li></ul></div></div>';
  const out=$('#pdp output'),[m,pl]=$$('#pdp .stepper button');
  m.onclick=()=>out.textContent=q=Math.max(1,q-1);pl.onclick=()=>out.textContent=q=Math.min(99,q+1);
  $('#pdpAdd').onclick=e=>addProduct(it,q,e.currentTarget,cs.length?fin:undefined);
  $('#pdpTry').onclick=()=>openTryChoice(it,cs.length?fin:0);
  $$('#pdpFins .sw').forEach((s,i)=>s.onclick=()=>{fin=i;$$('#pdpFins .sw').forEach((x,j)=>x.setAttribute('aria-pressed',i===j));$('#pdpCol').textContent=cs[i].n;$('#pdpNiche').innerHTML=picture(it,i)});
  $$('#pdpThumbs button').forEach(b=>b.onclick=()=>{$$('#pdpThumbs button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#pdpNiche').innerHTML='<img src="'+b.dataset.u+'" alt="">'});
}
function renderCategories(){
  const g=$('#catgrid');if(!g)return;
  if(!DATA.categories.length){$('#categories').hidden=true;return}
  g.innerHTML=DATA.categories.map(c=>{const n=P.filter(p=>!p.hidden&&p.categoryId===c.id||(!p.hidden&&p.c===c.name)).length;const first=P.find(p=>!p.hidden&&p.c===c.name&&p.img);const src=c.image?'/uploads/'+c.image:(first?first.img:'');return '<a class="catcard rv" href="#shop-'+c.slug+'"><span class="cimg">'+(src?'<img src="'+src+'" alt="'+esc(c.name)+'" loading="lazy">':'<svg viewBox="0 0 100 100" aria-hidden="true"><path d="'+(ICON[(P.find(p=>p.c===c.name)||{}).id]||ICON[(P.find(p=>p.c===c.name)||{}).k]||ICON.corner)+'"/></svg>')+'</span><b>'+esc(c.name)+'</b><small>'+n+(n===1?' piece':' pieces')+'</small></a>'}).join('');
}

/* ---------- account, checkout and payment ---------- */
let shipping=null, order=null, me=DATA.user||null;
async function api(path,payload,method){
  const r=await fetch(path,{method:method||(payload?'POST':'GET'),headers:payload?{'Content-Type':'application/json'}:undefined,body:payload?JSON.stringify(payload):undefined});
  let j={};try{j=await r.json()}catch(e){}
  if(!r.ok)throw new Error(j.error||'Something went wrong. Please try again.');
  return j;
}
function paintAcct(){const t=$('#acctTxt');if(t)t.textContent=me?(me.name?me.name.split(' ')[0]:'Account'):'Login'}
$('#acctBtn').onclick=()=>{location.hash='account'};
function loginBox(host,done){
  host.innerHTML='<div class="lg"><div class="field"><label>WhatsApp mobile number</label><input class="lg-ph" inputmode="numeric" maxlength="10" placeholder="10-digit number" autocomplete="tel-national"><small></small></div><button type="button" class="btn lg-send">Send OTP on WhatsApp</button><div class="lg-otp" hidden><div class="field"><label>Enter the 6-digit OTP</label><input class="lg-code" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="••••••"><small></small></div><button type="button" class="btn lg-verify">Verify and login</button><button type="button" class="link lg-again">Change number or resend</button></div></div>';
  const ph=host.querySelector('.lg-ph'),code=host.querySelector('.lg-code'),send=host.querySelector('.lg-send'),ver=host.querySelector('.lg-verify'),box=host.querySelector('.lg-otp');
  const e1=ph.nextElementSibling,e2=code.nextElementSibling;
  send.onclick=async()=>{e1.textContent='';if(!/^[6-9]\d{9}$/.test(ph.value.trim())){e1.textContent='Enter a valid 10-digit mobile number.';return}
    send.disabled=true;try{const r=await api('/api/auth/send-otp',{phone:ph.value.trim()});box.hidden=false;send.hidden=true;ph.readOnly=true;code.focus();e1.textContent=r.devOtp?'Test mode: your OTP is '+r.devOtp:'We sent a 6-digit OTP on WhatsApp.';e1.style.color=r.devOtp?'#8A6A24':'#2e7d4f'}catch(e){e1.style.color='';e1.textContent=e.message}send.disabled=false};
  ver.onclick=async()=>{e2.textContent='';ver.disabled=true;try{const r=await api('/api/auth/verify-otp',{phone:ph.value.trim(),code:code.value.trim()});me=r.user;paintAcct();toast('You are logged in');done&&done()}catch(e){e2.textContent=e.message}ver.disabled=false};
  host.querySelector('.lg-again').onclick=()=>{box.hidden=true;send.hidden=false;ph.readOnly=false;code.value='';e1.textContent='';ph.focus()};
}
async function doLogout(){try{await api('/api/auth/logout',{})}catch(e){}me=null;paintAcct();route()}
function fillAddr(){const set=(id,v)=>{const i=document.getElementById(id);if(i&&v&&!i.value)i.value=v};if(me){set('f-name',me.name);set('f-phone',me.phone);set('f-line',me.address);set('f-pin',me.pincode);set('f-city',me.city)}}
let ckm='guest';
function renderCheckout(){
  const modeBox=$('#ckMode'),lg=$('#ckLogin'),usr=$('#ckUser');
  if(me){modeBox.hidden=true;lg.hidden=true;usr.hidden=false;usr.innerHTML='<span>Logged in as <b>+91 '+esc(me.phone)+'</b></span><button type="button" class="link" id="ckOut">Logout</button>';$('#ckOut').onclick=doLogout;fillAddr();return}
  usr.hidden=true;modeBox.hidden=false;
  $$('#ckMode button').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.m===ckm);b.onclick=()=>{ckm=b.dataset.m;renderCheckout()}});
  lg.hidden=ckm!=='login';if(ckm==='login'&&!lg.firstChild)loginBox(lg,()=>renderCheckout());
}
async function renderAccount(){
  const box=$('#acctBody');
  if(!me){box.innerHTML='<div class="slab" style="position:static;max-width:520px;margin:0 auto"><h2>Login</h2><p style="margin:8px 0 18px;color:var(--muted)">We send a one-time code on WhatsApp. No password needed.</p><div id="acctLogin"></div></div>';loginBox($('#acctLogin'),()=>renderAccount());return}
  box.innerHTML='<div class="split"><div><h2>Your orders</h2><div id="myOrders"><p style="color:var(--muted);margin-top:14px">Loading…</p></div></div><div class="slab"><h2>Profile</h2><p style="margin:8px 0 14px;color:var(--muted)">+91 '+esc(me.phone)+'</p><div class="field"><label for="p-name">Name</label><input id="p-name" value="'+esc(me.name||'')+'"></div><div class="field"><label for="p-line">Address</label><input id="p-line" value="'+esc(me.address||'')+'"></div><div class="field"><label for="p-pin">PIN code</label><input id="p-pin" maxlength="6" value="'+esc(me.pincode||'')+'"></div><div class="field"><label for="p-city">City</label><input id="p-city" value="'+esc(me.city||'')+'"></div><button class="btn" id="pSave" style="margin-top:14px">Save details</button><button class="link" id="pOut" style="margin-top:14px">Logout</button></div></div>';
  $('#pOut').onclick=doLogout;
  $('#pSave').onclick=async()=>{try{await api('/api/auth/me',{name:$('#p-name').value,address:$('#p-line').value,pincode:$('#p-pin').value,city:$('#p-city').value},'PUT');Object.assign(me,{name:$('#p-name').value.trim(),address:$('#p-line').value.trim(),pincode:$('#p-pin').value.trim(),city:$('#p-city').value.trim()});paintAcct();toast('Details saved')}catch(e){toast(e.message)}};
  try{const os=await api('/api/me/orders');const SL={new:'Order received',processing:'Being prepared',shipped:'On the way',delivered:'Delivered',cancelled:'Cancelled'};
    $('#myOrders').innerHTML=os.length?os.map(o=>'<div class="ord"><div class="ordh"><b>'+esc(o.no)+'</b><span class="pill">'+esc(SL[o.status]||o.status)+'</span></div><ul>'+o.items.map(i=>'<li>'+esc(i.name)+(i.colour?' ('+esc(i.colour)+')':'')+' × '+i.qty+'</li>').join('')+'</ul><div class="ordf"><span>'+new Date(o.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})+'</span><b>'+rupee(o.total)+'</b></div>'+(o.tracking?'<small>Tracking: '+esc(o.tracking)+'</small>':'')+'</div>').join(''):'<p style="color:var(--muted);margin-top:14px">No orders yet. <a class="link" href="#shop">Browse the gallery</a></p>'}catch(e){$('#myOrders').innerHTML='<p class="err">'+esc(e.message)+'</p>'}
}
const rules=[['f-name',v=>v.length>1,'Enter your name.'],['f-phone',v=>/^[6-9]\d{9}$/.test(v),'Enter a 10-digit mobile number.'],['f-line',v=>v.length>5,'Enter your house, street and area.'],['f-pin',v=>/^[1-9]\d{5}$/.test(v),'Enter a 6-digit PIN code.'],['f-city',v=>true,'']];
$('#addr').addEventListener('submit',e=>{e.preventDefault();let bad=null;
  rules.forEach(([id,ok,msg])=>{const i=document.getElementById(id),good=ok(i.value.trim());i.setAttribute('aria-invalid',!good);i.nextElementSibling.textContent=good?'':msg;if(!good&&!bad)bad=i});
  if(bad){bad.focus();if(window.gsap&&!calm)gsap.fromTo(bad,{x:-8},{x:0,duration:.5,ease:'elastic.out(1,.3)'});return}
  shipping=Object.fromEntries(rules.map(([id])=>[id.slice(2),document.getElementById(id).value.trim()]));location.hash='payment'});
function loadRzp(){return new Promise((res,rej)=>{if(window.Razorpay)return res();const s=document.createElement('script');s.src='https://checkout.razorpay.com/v1/checkout.js';s.onload=res;s.onerror=()=>rej(new Error('Could not load the payment window. Check your internet connection.'));document.head.append(s)})}
$('#place').onclick=async()=>{
  const btn=$('#place'),err=$('#payErr');err.textContent='';btn.disabled=true;
  try{
    const items=trunk.map(x=>x.set?{set:x.set,qty:x.qty}:{pid:x.pid,qty:x.qty,colour:x.colour||''});
    const r=await api('/api/checkout',{items,shipping});
    await loadRzp();
    const rz=new Razorpay({key:r.rzp.key,amount:r.rzp.amount,currency:r.rzp.currency,order_id:r.rzp.orderId,name:'Maison Corinth',description:'Order '+r.orderNo,prefill:{name:shipping.name,contact:shipping.phone},theme:{color:'#B88A32'},
      handler:async resp=>{try{const v=await api('/api/checkout/verify',Object.assign({orderId:r.orderId},resp));order={id:v.orderNo,sum:v.total,n:count()};trunk=[];renderTrunk();location.hash='confirmed'}catch(e){err.textContent=e.message;btn.disabled=false}},
      modal:{ondismiss:()=>{btn.disabled=false}}});
    rz.on('payment.failed',ev=>{err.textContent=(ev.error&&ev.error.description)||'Payment failed. You can try again.';btn.disabled=false});
    rz.open();
  }catch(e){err.textContent=e.message;btn.disabled=false}
};
$$('.order-temple').forEach(t=>{const k=+t.dataset.step;t.innerHTML='<span class="roof'+(k===3?' on':'')+'"></span>'+['Cart','Delivery','Payment','Done'].map((l,i)=>'<div class="s'+(i<=k?' on':'')+'"><i></i>'+l+'</div>').join('')});

/* ---------- contact details from the admin settings ---------- */
function applySettings(){
  const L=[];
  if(SET.address)L.push(esc(SET.address));
  if(SET.phone)L.push('Call: <a href="tel:'+esc(SET.phone.replace(/[^\d+]/g,''))+'">'+esc(SET.phone)+'</a>');
  if(SET.whatsapp)L.push('WhatsApp: <a href="https://wa.me/'+esc(SET.whatsapp)+'" target="_blank" rel="noopener">+'+esc(SET.whatsapp)+'</a>');
  if(SET.email)L.push('<a href="mailto:'+esc(SET.email)+'">'+esc(SET.email)+'</a>');
  const ft=$('#ftContact');if(ft)ft.innerHTML=L.join('<br>')||'Contact details coming soon.';
  const hc=$('#helpContact');if(hc)hc.innerHTML=L.concat(SET.hours?['Hours: '+esc(SET.hours)]:[]).join('<br>')||'Contact details coming soon.';
  $$('[data-svc]').forEach(a=>{if(SET.whatsapp){a.href='https://wa.me/'+SET.whatsapp+'?text='+encodeURIComponent('Hello Maison Corinth, I would like to enquire about: '+a.dataset.svc+'.');a.target='_blank';a.rel='noopener'}});
  const fab=$('#waFab');if(fab&&SET.whatsapp){fab.hidden=false;fab.href='https://wa.me/'+SET.whatsapp+'?text='+encodeURIComponent('Hello Maison Corinth, I would like some help.')}
}

/* ---------- nav + routing ---------- */
const ind=$('.indicator'), links=$$('nav a'); let current=null;
const moveInd=a=>{if(!a){ind.style.width='0';return}ind.style.width=a.offsetWidth+'px';ind.style.transform='translateX('+a.offsetLeft+'px)'};
links.forEach(a=>{a.addEventListener('pointerenter',()=>moveInd(a));a.addEventListener('focus',()=>moveInd(a))});
$('nav').addEventListener('pointerleave',()=>moveInd(current));
const PAGES=['shop','product','cart','checkout','payment','confirmed','house','help','account'];
let page='home', first=true;
const openCart=()=>{drawer.classList.add('open');scrim.classList.add('on');setTimeout(()=>$('#closeCart').focus(),60)};
const closeCart=()=>{drawer.classList.remove('open');scrim.classList.remove('on')};
const HOME_TITLE='Maison Corinth | Decorative Wall Mouldings, Corners & Ornaments';
const PAGE_TITLE={shop:'Shop wall mouldings and corners',cart:'Your cart',checkout:'Checkout',payment:'Payment',confirmed:'Order confirmed',house:'The house',help:'Help and contact',account:'Your account'};
function route(){
  let h=location.hash.slice(1), arg='';
  if(h.startsWith('product-')){arg=h.slice(8);h='product'}
  if(h.startsWith('shop-')){const c=DATA.categories.find(x=>x.slug===h.slice(5));filter=c?c.name:'All';h='shop'}
  if(h==='checkout'&&!trunk.length)h='cart';
  if(h==='payment'&&(!trunk.length||!shipping))h=trunk.length?'checkout':'cart';
  if(h==='confirmed'&&!order)h='cart';
  const next=PAGES.includes(h)?h:'home', anchor=next==='home'?h:'';
  const swap=()=>{
    page=next;
    ['home',...PAGES].forEach(n=>document.getElementById('pg-'+n).hidden=n!==next);
    closeCart();$('nav').classList.remove('open');$('.menu').setAttribute('aria-expanded','false');
    document.title=next==='home'?HOME_TITLE:(PAGE_TITLE[next]||'Maison Corinth')+' | Maison Corinth';
    if(next==='shop')renderShop();
    if(next==='product')renderProduct(arg);
    if(next==='checkout')renderCheckout();
    if(next==='account')renderAccount();
    if(next==='payment'){$('#shipTo').textContent='Delivering to '+shipping.name+', '+shipping.line+(shipping.city?', '+shipping.city:'')+' '+shipping.pin+'.';$('#place').textContent='Pay '+rupee(grand())+' with Razorpay';$('#place').disabled=false;$('#payErr').textContent=''}
    if(next==='confirmed')$('#orderLine').textContent=order.id+' · '+order.n+' pieces · '+rupee(order.sum)+' paid.';
    document.documentElement.style.scrollBehavior='auto';
    const target=anchor&&document.getElementById(anchor);
    dispatchEvent(new Event('resize'));
    scrollTo(0,target?target.getBoundingClientRect().top+scrollY:0);
    document.documentElement.style.scrollBehavior='';
    $('header').classList.toggle('solid',next!=='home'||scrollY>40);
    current=links.find(a=>a.getAttribute('href')==='#'+(next==='product'?'shop':next))||null;moveInd(current);
    observeReveals();
    if(window.gsap&&!calm&&next!=='home'){
      const el=document.getElementById('pg-'+next);
      gsap.from(el.querySelectorAll('.crest h1, .crest p'),{y:34,opacity:0,stagger:.12,duration:.8,delay:.15});
      gsap.from(el.querySelectorAll('.order-temple i'),{scaleY:0,stagger:.12,duration:.9,ease:'back.out(1.4)',delay:.3});
      gsap.from(el.querySelectorAll('.card, .cols3 article, .pay button'),{y:50,opacity:0,stagger:.07,duration:.7,delay:.2,clearProps:'all'});
      if(next==='confirmed')gsap.from('#seal',{scale:2.6,rotation:-40,opacity:0,duration:.7,ease:'power4.in',delay:.2});
    }
  };
  if(!first&&next!==page&&window.gsap&&!calm){
    gsap.timeline().set('#gates',{visibility:'visible'})
      .fromTo('#gates i',{xPercent:i=>i?101:-101},{xPercent:0,duration:.42,ease:'power3.in'})
      .add(swap).to('#gates i',{xPercent:i=>i?101:-101,duration:.55,ease:'power3.out'},'+=.08')
      .set('#gates',{visibility:'hidden'});
  } else swap();
  first=false;
}
$('.menu').onclick=()=>{const o=$('nav').classList.toggle('open');$('.menu').setAttribute('aria-expanded',o)};
$('#openCart').onclick=openCart;$('#closeCart').onclick=()=>{closeCart();$('#openCart').focus()};scrim.onclick=closeCart;
addEventListener('keydown',e=>{if(e.key==='Escape'){closeCart();$('nav').classList.remove('open')}});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(page==='home'&&e.isIntersecting){current=links.find(a=>a.getAttribute('href')==='#'+e.target.id)||null;moveInd(current)}}),{rootMargin:'-45% 0px -50% 0px'});
$$('section[id]').forEach(s=>io.observe(s));

/* ---------- reveals, counters, ticker ---------- */
const rvIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');rvIO.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px',threshold:.05});
function observeReveals(){$$('.rv:not(.in)').forEach(el=>rvIO.observe(el))}
const tkItems=['Designed in CAD','Sliced to 0.1 mm','Printed layer by layer','Gilded by hand','Fixed in minutes','No mitre cutting'];
$('#tk').innerHTML=[0,1].map(()=>tkItems.map(t=>'<span>'+t+'</span>').join('')).join('');
function counters(){$$('[data-count]').forEach(el=>{const to=+el.dataset.count,dec=+(el.dataset.dec||0);if(calm||!window.gsap){el.textContent=to.toFixed(dec);return}const o={v:0};gsap.to(o,{v:to,duration:1.8,delay:.9,ease:'power2.out',onUpdate:()=>el.textContent=o.v.toFixed(dec)})})}

/* ---------- estimator ---------- */
function tween(el,to){const from=+el.textContent||0;if(!window.gsap||calm){el.textContent=to;return}const o={v:from};gsap.to(o,{v:to,duration:.5,onUpdate:()=>el.textContent=Math.round(o.v),onComplete:()=>el.textContent=to})}
function estimate(){
  const w=Math.min(60,Math.max(3,+$('#w').value||12)), h=Math.min(20,Math.max(6,+$('#h').value||10));
  const n=Math.max(1,Math.round(w/4)), pw=Math.max(1.5,(w-(n+1)*.75)/n), ph=Math.max(2,h-3);
  const len=Math.ceil(n*2*(pw+ph));
  tween($('#ePan'),n);tween($('#eCor'),n*4);tween($('#eLen'),len);
  const wa=$('#waSend');$('#msg').value='Hello Maison Corinth. My wall is '+w+' ft wide and '+h+' ft high. The estimate shows '+n+' panels, '+(n*4)+' corners and '+len+' ft of moulding. I am attaching a photo.';
  if(wa&&SET.whatsapp){wa.hidden=false;wa.href='https://wa.me/'+SET.whatsapp+'?text='+encodeURIComponent($('#msg').value)}
}
$('#w').oninput=$('#h').oninput=estimate; estimate();
$('#copy').onclick=()=>{const t=$('#msg'),b=$('#copy');const done=()=>{b.textContent='Copied. Paste it in WhatsApp';setTimeout(()=>b.textContent='Copy WhatsApp message',2600)};const fail=()=>{t.focus();t.select();b.textContent='Text selected. Press copy'};navigator.clipboard?navigator.clipboard.writeText(t.value).then(done,fail):fail()};

/* ---------- try it on a wall ---------- */
const twSrc=(it,f)=>{const m=/src="([^"]+)"/.exec(picture(it,f||0,'card'));return m?m[1]:''};
function twModal(html,cls){
  const m=document.createElement('div');m.className='tw-modal '+(cls||'');
  m.innerHTML='<div class="tw-card" role="dialog" aria-modal="true">'+html+'</div>';
  m.addEventListener('pointerdown',e=>{if(e.target===m&&!m.dataset.static)twClose(m)});
  const x=m.querySelector('.tw-x');if(x)x.addEventListener('click',()=>twClose(m));
  document.body.append(m);document.documentElement.classList.add('tw-lock');
  requestAnimationFrame(()=>m.classList.add('on'));return m;
}
function twClose(m){
  if(m.onclose)m.onclose();m.remove();
  if(!document.querySelector('.tw-modal'))document.documentElement.classList.remove('tw-lock');
}
addEventListener('keydown',e=>{if(e.key==='Escape'){const l=[...document.querySelectorAll('.tw-modal')].pop();if(l)twClose(l)}});

function twReadFile(file,done){
  const u=URL.createObjectURL(file),im=new Image();
  im.onload=()=>{const k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);done(c.toDataURL('image/jpeg',.9))};
  im.onerror=()=>toast('Could not read that photo');im.src=u;
}
function twPickFile(done,capture){
  const f=document.createElement('input');f.type='file';f.accept='image/*';if(capture)f.capture='environment';
  f.onchange=()=>{if(f.files[0])twReadFile(f.files[0],done)};f.click();
}
function twCamera(done){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){twPickFile(done,true);return}
  const m=twModal('<button class="tw-x" aria-label="Close">×</button><h2>Take a photo of your wall</h2><div class="tw-cam"><video autoplay playsinline muted></video></div><div class="tw-btns"><button class="btn" data-a="snap">Capture</button><button class="btn ghost" data-a="flip">Switch camera</button></div><p class="tw-err"></p>');
  m.dataset.static='1';
  let stream=null,facing='environment';const v=m.querySelector('video'),err=m.querySelector('.tw-err');
  const stop=()=>{if(stream)stream.getTracks().forEach(t=>t.stop());stream=null};
  m.onclose=stop;
  const start=async()=>{stop();err.textContent='';
    try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:facing},width:{ideal:1920}},audio:false});v.srcObject=stream}
    catch(e){err.textContent='Camera is not available. Please allow camera access, or upload a photo instead.'}};
  m.querySelector('[data-a=flip]').onclick=()=>{facing=facing==='environment'?'user':'environment';start()};
  m.querySelector('[data-a=snap]').onclick=()=>{
    if(!v.videoWidth){err.textContent='Camera is still starting, try again.';return}
    const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);
    const url=c.toDataURL('image/jpeg',.9);twClose(m);done(url);
  };
  start();
}
function twSiteWall(color){
  const W=1400,H=900,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  x.fillStyle=color;x.fillRect(0,0,W,H);
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(255,255,255,.38)');g.addColorStop(.6,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.08)');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle='rgba(255,255,255,.55)';x.fillRect(0,0,W,46);x.strokeStyle='#B88A32';x.lineWidth=4;x.strokeRect(0,0,W,46);
  [[70,110,360,600],[520,110,360,600],[970,110,360,600]].forEach(([a,b,w,h])=>{
    x.strokeStyle='#B88A32';x.lineWidth=6;x.strokeRect(a,b,w,h);x.strokeStyle='#E7C56E';x.lineWidth=2;x.strokeRect(a+14,b+14,w-28,h-28);
    x.fillStyle='rgba(255,255,255,.18)';x.fillRect(a+14,b+14,w-28,h-28)});
  x.fillStyle='rgba(255,255,255,.6)';x.fillRect(0,742,W,34);x.strokeStyle='#B88A32';x.lineWidth=3;x.strokeRect(0,742,W,34);
  const f=x.createLinearGradient(0,776,0,H);f.addColorStop(0,'#D9A97A');f.addColorStop(1,'#B98557');x.fillStyle=f;x.fillRect(0,776,W,H-776);
  x.strokeStyle='rgba(0,0,0,.12)';x.lineWidth=2;for(let i=0;i<5;i++){x.beginPath();x.moveTo(0,800+i*24);x.lineTo(W,800+i*24);x.stroke()}
  return c.toDataURL('image/jpeg',.92);
}

function openTryChoice(it,fin){
  const m=twModal('<button class="tw-x" aria-label="Close">×</button><h2>Try it on a wall</h2><p class="tw-sub">See <b>'+esc(it.n)+'</b> on a wall before you buy.</p>'+
    '<div class="tw-opts"><div class="tw-opt"><h3>My own wall</h3><p>Use a photo of your wall: take one now, or upload one from your phone or computer.</p><div class="tw-btns"><button class="btn sm" data-a="cam">Open camera</button><button class="btn ghost sm" data-a="up">Upload photo</button></div></div>'+
    '<div class="tw-opt"><h3>Our wall</h3><p>Try it on a sample panelled wall from our website.</p><div class="tw-btns"><button class="btn ghost sm" data-a="site">Use our wall</button></div></div></div>');
  const go=(bg,site)=>{twClose(m);openTryEditor(bg,it,fin,site)};
  m.querySelector('[data-a=cam]').onclick=()=>twCamera(u=>openTryEditor(u,it,fin,false));
  m.querySelector('[data-a=up]').onclick=()=>twPickFile(u=>go(u,false));
  m.querySelector('[data-a=site]').onclick=()=>go(twSiteWall(PAINT[1][1]),true);
}

function openTryPicker(onPick){
  const list=P.filter(p=>!p.hidden);
  const m=twModal('<button class="tw-x" aria-label="Close">×</button><h2>Add another product</h2><input type="search" class="tw-search" placeholder="Search products" aria-label="Search products"><div class="tw-plist"></div>');
  const box=m.querySelector('.tw-plist'),inp=m.querySelector('.tw-search');
  const draw=()=>{const q=inp.value.trim().toLowerCase();
    const r=list.filter(p=>!q||(p.n+' '+(p.c||'')).toLowerCase().includes(q));
    box.innerHTML=r.length?'':'<p class="tw-empty">No products found.</p>';
    r.forEach(p=>{const b=document.createElement('button');b.type='button';b.className='tw-pi';const bg=bgOf(p);
      b.innerHTML='<span class="tw-pimg"'+(bg?' style="background:'+bg+'"':'')+'>'+picture(p,0)+'</span><b>'+esc(p.s0)+'</b><span>'+priceHtml(p)+'</span>';
      b.onclick=()=>{twClose(m);onPick(p)};box.append(b)})};
  inp.oninput=draw;draw();setTimeout(()=>inp.focus(),50);
}

function openTryEditor(bgUrl,firstIt,firstFin,site){
  const m=twModal('<div class="tw-top"><b>Try it on a wall</b><div class="tw-top-r"><button class="btn ghost sm" data-a="dl" type="button">Save picture</button><button class="tw-x" aria-label="Close">×</button></div></div>'+
    '<div class="tw-stagewrap"><div class="tw-stage tw-blend"><img class="tw-bg" alt="" draggable="false"></div></div>'+
    '<div class="tw-hint">Drag a piece to move it. Use the round handles to turn or resize it.</div>'+
    '<div class="tw-bar"><div class="tw-ctl"><label>Size <input type="range" min="4" max="100" value="22" data-a="size"></label><label>Turn <input type="range" min="-180" max="180" value="0" data-a="rot"></label>'+
    '<button class="btn ghost sm" data-a="flip" type="button">Mirror</button><button class="btn ghost sm" data-a="del" type="button">Remove</button></div>'+
    '<div class="tw-ctl"><button class="btn ghost sm" data-a="more" type="button">Add more (same design)</button><button class="btn ghost sm" data-a="other" type="button">Add another product</button>'+
    '<label class="tw-chk"><input type="checkbox" checked data-a="blend"> Hide photo background</label>'+(site?'<span class="tw-paint">'+PAINT.map((p,i)=>'<button type="button" class="sw" data-p="'+i+'" aria-label="'+p[0]+' wall" aria-pressed="'+(i===1)+'" style="background:'+p[1]+'"></button>').join('')+'</span>':'')+'</div>'+
    '<div class="tw-sum"><span data-a="sum"></span><button class="btn sm" data-a="cart" type="button">Add all to cart</button></div></div>','tw-ed');
  m.dataset.static='1';
  const stage=m.querySelector('.tw-stage'),wrap=m.querySelector('.tw-stagewrap'),bg=m.querySelector('.tw-bg');
  const A=n=>m.querySelector('[data-a='+n+']');
  const items=[];let sel=null,uidn=0;
  const MAXSAME=5,MAXALL=15;
  let SW=1,SH=1;
  const fit=()=>{const nw=bg.naturalWidth||4,nh=bg.naturalHeight||3,aw=wrap.clientWidth-16,ah=wrap.clientHeight-16,k=Math.min(aw/nw,ah/nh);
    SW=Math.max(100,Math.floor(nw*k));SH=Math.max(75,Math.floor(nh*k));stage.style.width=SW+'px';stage.style.height=SH+'px';items.forEach(paint)};
  bg.onload=fit;bg.src=bgUrl;
  const ro=new ResizeObserver(fit);ro.observe(wrap);
  const prevClose=m.onclose;m.onclose=()=>{ro.disconnect();if(prevClose)prevClose()};

  function paint(o){
    const e=o.el;e.style.left=(o.x*SW)+'px';e.style.top=(o.y*SH)+'px';e.style.width=(o.w*SW)+'px';
    e.style.transform='translate(-50%,-50%) rotate('+o.r+'deg)';e.firstChild.style.transform=o.flip?'scaleX(-1)':'';
    e.classList.toggle('sel',o===sel);
  }
  function syncCtl(){
    const on=!!sel;['size','rot','flip','del','more'].forEach(n=>A(n).disabled=!on);
    if(sel){A('size').value=Math.round(sel.w*100);A('rot').value=Math.round(sel.r)}
    items.forEach(paint);
    const cnt=new Map();items.forEach(o=>cnt.set(o.it,(cnt.get(o.it)||0)+1));
    A('sum').textContent=items.length?[...cnt].map(([p,n])=>n+' × '+p.s0).join(', '):'Nothing on the wall yet';
    A('cart').disabled=!items.length;
  }
  function select(o){sel=o;syncCtl()}
  function addItem(it,fin,base){
    if(items.length>=MAXALL){toast('You can place up to '+MAXALL+' pieces');return}
    const o={id:++uidn,it,fin:fin||0,x:base?Math.min(.95,base.x+.06):.5,y:base?Math.min(.95,base.y+.06):.5,w:base?base.w:.22,r:base?base.r:0,flip:base?base.flip:false};
    const e=document.createElement('div');e.className='tw-item';e.dataset.id=o.id;
    e.innerHTML='<img alt="" draggable="false" src="'+twSrc(it,o.fin)+'"><span class="tw-h tw-rot" title="Turn"></span><span class="tw-h tw-rs" title="Resize"></span>';
    o.el=e;items.push(o);stage.append(e);select(o);
  }
  /* dragging, resizing, turning */
  stage.addEventListener('pointerdown',ev=>{
    const el=ev.target.closest('.tw-item');
    if(!el){select(null);return}
    ev.preventDefault();
    const o=items.find(x=>x.id==el.dataset.id);select(o);
    const r=stage.getBoundingClientRect(),cx=r.left+o.x*SW,cy=r.top+o.y*SH;
    const mode=ev.target.classList.contains('tw-rot')?'rot':ev.target.classList.contains('tw-rs')?'rs':'mv';
    const sx=ev.clientX,sy=ev.clientY,ox=o.x,oy=o.y,ow=o.w,d0=Math.max(8,Math.hypot(ev.clientX-cx,ev.clientY-cy));
    const mv=e=>{
      if(mode==='mv'){o.x=Math.min(1,Math.max(0,ox+(e.clientX-sx)/SW));o.y=Math.min(1,Math.max(0,oy+(e.clientY-sy)/SH))}
      else if(mode==='rot'){o.r=Math.round(Math.atan2(e.clientY-cy,e.clientX-cx)*180/Math.PI+90);if(o.r>180)o.r-=360}
      else{o.w=Math.min(1,Math.max(.04,ow*Math.hypot(e.clientX-cx,e.clientY-cy)/d0))}
      paint(o);if(mode!=='mv'){A('size').value=Math.round(o.w*100);A('rot').value=Math.round(o.r)}
    };
    const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)};
    addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up);
  });
  A('size').oninput=e=>{if(sel){sel.w=e.target.value/100;paint(sel)}};
  A('rot').oninput=e=>{if(sel){sel.r=+e.target.value;paint(sel)}};
  A('flip').onclick=()=>{if(sel){sel.flip=!sel.flip;paint(sel)}};
  const remove=()=>{if(!sel)return;sel.el.remove();items.splice(items.indexOf(sel),1);select(items[items.length-1]||null)};
  A('del').onclick=remove;
  const key=e=>{if((e.key==='Delete'||e.key==='Backspace')&&sel&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)&&document.body.contains(m)){e.preventDefault();remove()}};
  addEventListener('keydown',key);const pc=m.onclose;m.onclose=()=>{removeEventListener('keydown',key);pc&&pc()};
  A('more').onclick=()=>{
    const base=sel||items[items.length-1];if(!base)return;
    if(items.filter(o=>o.it===base.it).length>=MAXSAME){toast('You can add this design up to '+MAXSAME+' times');return}
    addItem(base.it,base.fin,base);
  };
  A('other').onclick=()=>openTryPicker(p=>addItem(p,0));
  A('blend').onchange=e=>stage.classList.toggle('tw-blend',e.target.checked);
  m.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{m.querySelectorAll('[data-p]').forEach(x=>x.setAttribute('aria-pressed',x===b));bg.src=twSiteWall(PAINT[+b.dataset.p][1])});
  A('cart').onclick=e=>{
    const cnt=new Map();items.forEach(o=>cnt.set(o.it,(cnt.get(o.it)||0)+1));
    cnt.forEach((n,p)=>addProduct(p,n,e.currentTarget));
  };
  A('dl').onclick=()=>{
    try{
      const k=Math.min(1,1600/Math.max(bg.naturalWidth,bg.naturalHeight)),CW=Math.round(bg.naturalWidth*k),CH=Math.round(bg.naturalHeight*k);
      const c=document.createElement('canvas');c.width=CW;c.height=CH;const x=c.getContext('2d');x.drawImage(bg,0,0,CW,CH);
      items.forEach(o=>{const im=o.el.firstChild;if(!im.naturalWidth)return;const w=o.w*CW,h=w*im.naturalHeight/im.naturalWidth;
        x.save();x.translate(o.x*CW,o.y*CH);x.rotate(o.r*Math.PI/180);if(o.flip)x.scale(-1,1);x.globalCompositeOperation=stage.classList.contains('tw-blend')?'multiply':'source-over';x.drawImage(im,-w/2,-h/2,w,h);x.restore()});
      c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='my-wall.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)},'image/jpeg',.92);
    }catch(e){toast('Could not save the picture')}
  };
  addItem(firstIt,firstFin);
}

/* ---------- rooms ---------- */
const rooms=(DATA.rooms||[]).map(r=>[r.name,r.bg||'#F3D5C8',r.points||[],r]);
const GD='#B88A32',GL='#E7C56E';
const fr=(x,y,w,h,f,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+f+'" stroke="'+GD+'" stroke-width="4"/><rect x="'+(x+8)+'" y="'+(y+8)+'" width="'+(w-16)+'" height="'+(h-16)+'" fill="none" stroke="'+GL+'" stroke-width="1.6"/>'+(c===0?'':[[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]].map(([a,b,sx,sy])=>'<use href="#cm" transform="translate('+a+' '+b+') scale('+sx+' '+sy+')"/>').join(''));
const lamp=(x,y,col,k)=>'<circle class="glow '+(k||'')+'" cx="'+x+'" cy="'+y+'" r="34" fill="url(#gl)"/><path d="M'+(x-15)+' '+(y+13)+'L'+(x-9)+' '+(y-12)+'H'+(x+9)+'L'+(x+15)+' '+(y+13)+'z" fill="'+col+'" stroke="'+GD+'" stroke-width="2"/>';
const base=(wall,floor,fl2)=>'<defs><radialGradient id="gl"><stop offset="0" stop-color="#FFE9A0" stop-opacity=".95"/><stop offset="1" stop-color="#FFE9A0" stop-opacity="0"/></radialGradient><linearGradient id="wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".08"/></linearGradient><g id="cm" fill="none" stroke="'+GD+'" stroke-width="2.6" stroke-linecap="round"><path d="M2 2H30M2 2V30M2 2q16 0 16 14q0 10-10 10M7 7q11 0 11 10"/><circle cx="24" cy="24" r="3.2" fill="'+GL+'"/></g></defs><rect width="600" height="460" fill="'+wall+'"/><rect width="600" height="460" fill="url(#wl)"/><rect y="372" width="600" height="88" fill="'+floor+'"/>'+[0,1,2,3,4,5].map(i=>'<path d="M0 '+(392+i*14)+'H600" stroke="'+fl2+'" stroke-width="2" opacity=".55"/>').join('')+'<rect y="360" width="600" height="14" fill="#FBF0D4" stroke="'+GD+'" stroke-width="2"/><rect width="600" height="28" fill="#FBF0D4" stroke="'+GD+'" stroke-width="2"/>'+Array.from({length:30},(_,i)=>'<rect x="'+(8+i*20)+'" y="28" width="10" height="9" fill="#F1DDA8" stroke="'+GD+'" stroke-width="1"/>').join('');
const scenes=[
/* salon */
()=>base('#F3D5C8','#D9A97A','#B98557')+fr(34,56,120,290,'#FBE6DC')+fr(446,56,120,290,'#FBE6DC')+
'<ellipse cx="300" cy="170" rx="68" ry="88" fill="#F5D88B" stroke="'+GD+'" stroke-width="5"/><ellipse cx="300" cy="170" rx="56" ry="76" fill="#CBE7EC" stroke="'+GD+'" stroke-width="2"/><path d="M262 130q38-30 76 0" stroke="#fff" stroke-width="5" fill="none" opacity=".7"/>'+[[300,78],[300,262],[232,170],[368,170]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="7" fill="'+GL+'" stroke="'+GD+'" stroke-width="2"/>').join('')+
[205,395].map((x,i)=>'<path d="M'+x+' 170q-20 0-20-22" fill="none" stroke="'+GD+'" stroke-width="4"/>'+lamp(x-20,136,'#FFF3D0',i?'b':'')).join('')+
'<ellipse cx="300" cy="424" rx="250" ry="24" fill="#E5798B"/><ellipse cx="300" cy="424" rx="220" ry="18" fill="none" stroke="#FCEFD2" stroke-width="3"/><ellipse cx="300" cy="424" rx="160" ry="12" fill="#F3C25A" opacity=".5"/>'+
'<rect x="120" y="262" width="360" height="86" rx="30" fill="#22AE9E"/><rect x="100" y="300" width="400" height="60" rx="18" fill="#1B8F82"/><rect x="108" y="296" width="384" height="34" rx="14" fill="#2BC0AE"/><rect x="132" y="358" width="14" height="16" fill="'+GD+'"/><rect x="454" y="358" width="14" height="16" fill="'+GD+'"/><rect x="150" y="270" width="64" height="56" rx="12" fill="#E56A52"/><rect x="388" y="270" width="64" height="56" rx="12" fill="#F3B646"/><rect x="226" y="276" width="148" height="46" rx="12" fill="#2BC0AE" stroke="#1B8F82" stroke-width="2"/>'+
'<g transform="translate(528 338)"><path d="M-12 0h24l-4 30h-16z" fill="#DB5A92" stroke="'+GD+'" stroke-width="2"/><path d="M0 0V-34M0 -10q-14-10-18-22M0 -16q14-8 18-24" stroke="#2E8F5E" stroke-width="3" fill="none"/><circle cx="-18" cy="-34" r="6" fill="#F3B646"/><circle cx="18" cy="-42" r="6" fill="#E56A52"/><circle cx="0" cy="-38" r="6" fill="#fff"/></g>',
/* boudoir */
()=>base('#E9D0E2','#D8A6B4','#B9788C')+fr(22,60,86,250,'#F7E3F0')+fr(492,60,86,250,'#F7E3F0')+
'<path d="M150 360V190q150-150 300 0v170z" fill="#F9E7F1" stroke="'+GD+'" stroke-width="7"/><path d="M168 360V194q132-130 264 0v166z" fill="none" stroke="'+GL+'" stroke-width="2"/><path d="M168 194q132-130 264 0" fill="none" stroke="#DB5A92" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/>'+[[300,76],[196,128],[404,128]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="8" fill="'+GL+'" stroke="'+GD+'" stroke-width="2"/>').join('')+
'<rect x="170" y="236" width="260" height="70" rx="20" fill="#C9487A"/><rect x="170" y="240" width="260" height="66" rx="20" fill="none" stroke="'+GL+'" stroke-width="2" stroke-dasharray="3 7"/>'+
'<rect x="152" y="296" width="296" height="62" rx="14" fill="#F6CFE0"/><rect x="152" y="296" width="296" height="30" rx="14" fill="#FFF3F8"/><rect x="152" y="326" width="296" height="14" fill="#F3B646"/><ellipse cx="228" cy="284" rx="50" ry="22" fill="#FFF8FB" stroke="#E7B6CC" stroke-width="2"/><ellipse cx="372" cy="284" rx="50" ry="22" fill="#FFF8FB" stroke="#E7B6CC" stroke-width="2"/><rect x="140" y="354" width="14" height="20" fill="'+GD+'"/><rect x="446" y="354" width="14" height="20" fill="'+GD+'"/>'+
[[88,0],[512,1]].map(([x,i])=>'<rect x="'+(x-30)+'" y="312" width="60" height="50" rx="6" fill="#F4E2CA" stroke="'+GD+'" stroke-width="3"/><rect x="'+(x-24)+'" y="322" width="48" height="4" fill="'+GD+'"/>'+lamp(x,290,'#FFD9E8',i?'b':'')).join('')+
'<ellipse cx="300" cy="424" rx="200" ry="22" fill="#7FD1C4"/><ellipse cx="300" cy="424" rx="160" ry="15" fill="none" stroke="#FCEFD2" stroke-width="3"/>',
/* library */
()=>base('#CFE5D6','#C9935E','#A6733F')+
[40,400].map((x,k)=>'<rect x="'+x+'" y="52" width="160" height="308" fill="#8B5A3A" stroke="'+GD+'" stroke-width="4"/>'+[0,1,2,3].map(r=>{let bx=x+8,out='<rect x="'+(x+6)+'" y="'+(110+r*66)+'" width="148" height="6" fill="#B07A4C"/>';const cols=['#E56A52','#22AE9E','#F3B646','#DB5A92','#5B7FD1','#F6EBDD'];for(let j=0;j<9;j++){const w=10+((j*7+r*3+k)%9),h=34+((j*5+r*11)%20);out+='<rect x="'+bx+'" y="'+(110+r*66-h)+'" width="'+w+'" height="'+h+'" fill="'+cols[(j+r*2+k)%6]+'" stroke="rgba(0,0,0,.18)"/>';bx+=w+2;if(bx>x+142)break}return out}).join('')+[[x,52],[x+160,52],[x,360],[x+160,360]].map(([a,b],i)=>'<use href="#cm" transform="translate('+a+' '+b+') scale('+(i%2?-1:1)+' '+(i>1?-1:1)+')"/>').join('')).join('')+
fr(232,70,136,150,'#F8E3A8')+'<circle cx="300" cy="125" r="22" fill="#F3B646"/><path d="M244 206q30-50 56-22t56-34v50z" fill="#22AE9E"/><path d="M244 206q50-30 112 0v8H244z" fill="#2E8F5E"/>'+
'<rect x="215" y="304" width="170" height="14" rx="3" fill="#B7673C" stroke="'+GD+'" stroke-width="2"/><rect x="226" y="318" width="10" height="56" fill="#A0582F"/><rect x="364" y="318" width="10" height="56" fill="#A0582F"/>'+
'<circle class="glow" cx="342" cy="268" r="42" fill="url(#gl)"/><path d="M324 304h36M342 304V282" stroke="'+GD+'" stroke-width="4"/><path d="M322 284q20-34 40 0z" fill="#1F9E7C" stroke="'+GD+'" stroke-width="2"/>'+
'<rect x="246" y="290" width="26" height="14" fill="#E7C56E" stroke="'+GD+'" stroke-width="2"/><ellipse cx="259" cy="266" rx="11" ry="15" fill="#F6EBDD" stroke="#CDBA95" stroke-width="2"/><path d="M247 280q12 16 24 0z" fill="#F6EBDD" stroke="#CDBA95" stroke-width="2"/><rect x="286" y="296" width="30" height="8" fill="#E56A52"/><rect x="288" y="288" width="26" height="8" fill="#5B7FD1"/>'+
'<ellipse cx="300" cy="424" rx="190" ry="20" fill="#DB5A92"/><ellipse cx="300" cy="424" rx="150" ry="13" fill="none" stroke="#FCEFD2" stroke-width="3"/>',
/* banquet */
()=>base('#F6E6BE','#CFA073','#A9784B')+
'<g transform="translate(300 96)">'+Array.from({length:16},(_,i)=>'<ellipse cx="0" cy="-34" rx="9" ry="22" transform="rotate('+i*22.5+')" fill="'+(i%2?'#F6D98F':'#E7B95A')+'" stroke="'+GD+'" stroke-width="1.5"/>').join('')+'<circle r="64" fill="none" stroke="'+GD+'" stroke-width="3"/><circle r="72" fill="none" stroke="'+GL+'" stroke-width="1.5" stroke-dasharray="3 6"/><circle r="14" fill="#D9A03A" stroke="'+GD+'" stroke-width="2"/></g>'+
'<path d="M300 168V196M300 196H210M300 196H390M210 196v14M390 196v14M300 196v14" stroke="'+GD+'" stroke-width="4" fill="none"/>'+[210,300,390].map((x,i)=>'<circle class="glow '+(i%2?'b':'')+'" cx="'+x+'" cy="214" r="30" fill="url(#gl)"/><rect x="'+(x-4)+'" y="210" width="8" height="22" fill="#FFF8E6" stroke="'+GD+'" stroke-width="1.5"/>').join('')+
fr(36,100,110,170,'#FBE3A8')+fr(454,100,110,170,'#FBE3A8')+'<circle cx="91" cy="160" r="18" fill="#E56A52"/><path d="M52 246q39-52 78 0z" fill="#22AE9E"/><circle cx="509" cy="160" r="18" fill="#F3B646"/><path d="M470 246q39-52 78 0z" fill="#DB5A92"/>'+
[[96,0],[480,1]].map(([x,i])=>'<rect x="'+(x-4)+'" y="316" width="30" height="60" rx="5" fill="#22AE9E" stroke="'+GD+'" stroke-width="2"/><rect x="'+(x-4)+'" y="280" width="30" height="40" rx="8" fill="#1B8F82"/>').join('')+
'<path d="M110 306H490l-14 70H124z" fill="#E5798B"/><rect x="100" y="298" width="400" height="14" rx="4" fill="#F8EAC7" stroke="'+GD+'" stroke-width="2.5"/><path d="M124 366h352" stroke="#F3C25A" stroke-width="4" stroke-dasharray="6 6"/>'+[170,300,430].map((x,i)=>'<circle class="glow '+(i%2?'b':'')+'" cx="'+x+'" cy="270" r="32" fill="url(#gl)"/><rect x="'+(x-5)+'" y="276" width="10" height="22" fill="'+GL+'" stroke="'+GD+'" stroke-width="2"/><rect x="'+(x-10)+'" y="296" width="20" height="4" fill="'+GD+'"/><ellipse cx="'+x+'" cy="266" rx="4" ry="9" fill="#FFB43C"/>').join('')+
'<ellipse cx="300" cy="426" rx="250" ry="22" fill="#F3C25A" opacity=".55"/>'];
if(!rooms.length){const re=document.getElementById('rooms');re&&(re.hidden=true);document.querySelectorAll('a[href="#rooms"]').forEach(a=>a.hidden=true)}else{
const roomArt=$('#roomArt');
const SCENE_KEY={salon:0,boudoir:1,library:2,banquet:3};
rooms.map((r,i)=>[r[3],i]).reverse().forEach(([rm,i])=>{
  let el;
  if(rm.image){el=document.createElement('div');el.className='scene photo';el.innerHTML='<img src="/uploads/'+esc(rm.image)+'" alt="" draggable="false">'}
  else if(rm.scene in SCENE_KEY){el=document.createElementNS('http://www.w3.org/2000/svg','svg');el.setAttribute('viewBox','0 0 600 460');el.setAttribute('class','scene');el.setAttribute('preserveAspectRatio','xMidYMid slice');el.innerHTML=scenes[SCENE_KEY[rm.scene]]()}
  else{el=document.createElement('div');el.className='scene'}
  el.style.display=i?'none':'';roomArt.prepend(el)});
const rdots=$('#rdots');rdots.innerHTML=rooms.map(()=>'<i></i>').join('');
const acc=$('#acc');let cur=-1;
const money=n=>'₹'+(n||0).toLocaleString('en-IN');
rooms.forEach((r,i)=>{const d=document.createElement('div');d.innerHTML='<h3><button aria-expanded="'+(i===0)+'" aria-controls="p'+i+'"><span class="rn">0'+(i+1)+'</span><span class="nm">'+esc(r[0])+'</span><em>'+money(r[3].price)+'</em><i aria-hidden="true"></i></button></h3><div class="panel'+(i===0?' open':'')+'" id="p'+i+'"><div><ul>'+r[2].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul><button class="btn ghost sm add">Add '+esc(r[0].toLowerCase())+' set to cart</button></div></div><span class="bar"></span>';acc.append(d);
  
  d.querySelector('.add').onclick=e=>add('room-'+r[3].id,r[0]+' set',r[3].price,1,e.currentTarget,{set:r[3].id});
});
function show(i,first){
  if(i===cur&&!first)return;
  cur=i;
  $$('#acc h3 button').forEach((b,j)=>{b.setAttribute('aria-expanded',j===i);$('#p'+j).classList.toggle('open',j===i)});
  roomArt.style.background=rooms[i][1];
  const sc=$$('#roomArt .scene');sc.forEach((g,j)=>g.style.display=j===i?'':'none');
  $$('#rdots i').forEach((x,j)=>x.classList.toggle('on',j===i));
  $('#rtName').textContent=rooms[i][0];$('#rtPrice').textContent=money(rooms[i][3].price);
  if(!first&&window.gsap&&!calm)gsap.fromTo(sc[i],{opacity:0,scale:1.06},{opacity:1,scale:1,duration:.8,ease:'power2.out'});
}
/* the section is pinned: scrolling walks through the rooms, then the page carries on */
const roomsEl=$('#rooms');roomsEl.style.height='calc(100vh + '+(rooms.length*82.5)+'vh)';
const roomSpan=()=>Math.max(1,roomsEl.offsetHeight-innerHeight);
function roomScroll(){
  const p=clamp(-roomsEl.getBoundingClientRect().top/roomSpan(),0,.9999),f=p*rooms.length,i=Math.floor(f);
  show(i);
  $$('#acc .bar').forEach((b,j)=>{b.style.animation='none';b.style.width=(j<i?100:j===i?(f-i)*100:0)+'%'});
}
addEventListener('scroll',roomScroll,{passive:true});addEventListener('resize',roomScroll);
$$('#acc h3 button').forEach((b,i)=>b.onclick=()=>{scrollTo({top:roomsEl.getBoundingClientRect().top+scrollY+(i+.5)/rooms.length*roomSpan(),behavior:calm?'auto':'smooth'})});
show(0,true);
}
roomScroll();

/* ---------- design cards ---------- */
const cardFin={};
function renderCards(){
  const box=$('#cards');box.innerHTML='';
  const FEATURED=P.filter(p=>!p.hidden).slice(0,8);
  FEATURED.forEach((it,n)=>{
    const id=it.id;cardFin[id]=cardFin[id]||0;
    const c=document.createElement('article');c.className='pcard rv';c.style.setProperty('--d',n*90);c.dataset.id=id;
    c.innerHTML=(it.tag?'<span class="tag">'+esc(it.tag)+'</span>':'')+'<div class="pimg" data-id="'+id+'"'+(bgOf(it)?' style="background:'+bgOf(it)+'"':'')+' title="Drag me to the cart'+(it.k==='custom'?'':' or the wall')+'"><span class="grip" aria-hidden="true">⋮⋮</span><span class="pic">'+picture(it,0)+'</span></div><h3><a class="plink" href="#product-'+id+'">'+esc(it.s0)+'</a></h3><p class="pd">'+esc(it.d||'')+'</p><ul class="spec">'+(it.spec||[]).map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>'+(colorsOf(it).length?'<div class="fins" role="group" aria-label="Colour">'+colorsOf(it).map((f,i)=>'<button class="sw" aria-label="'+esc(f.n)+'" aria-pressed="'+(i===0)+'" style="background:'+esc(f.hex)+'"></button>').join('')+'</div>':'')+'<div class="prow"><span class="price">'+rupee(it.p)+'<small>'+(it.k==='corner'&&it.style3d?'set of 4':'each')+'</small></span><button class="btn add">Add to cart</button></div>';
    box.append(c);
    const pic=c.querySelector('.pic');
    c.querySelectorAll('.sw').forEach((s,i)=>s.onclick=()=>{cardFin[id]=i;c.querySelectorAll('.sw').forEach((x,j)=>x.setAttribute('aria-pressed',i===j));const img=pic.firstElementChild;if(img&&img.animate)img.animate([{opacity:1},{opacity:0,transform:'scale(.9) rotate(-6deg)'}],{duration:160}).onfinish=()=>{pic.innerHTML=picture(it,i);const n2=pic.firstElementChild;n2&&n2.animate&&n2.animate([{opacity:0,transform:'scale(1.1) rotate(6deg)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'})};else pic.innerHTML=picture(it,i)});
    c.querySelector('.add').onclick=e=>addProduct(it,1,e.currentTarget,cardFin[id]);
    const more=document.createElement('a');more.className='view-more';more.href='#product-'+id;more.textContent='View details →';c.querySelector('.add').before(more);
    let dn=null;c.addEventListener('pointerdown',e=>{dn=[e.clientX,e.clientY]});
    c.addEventListener('click',e=>{if(e.target.closest('button,a,.sw'))return;if(dn&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6)return;location.hash='product-'+id});
    c.style.cursor='pointer';
    const im=c.querySelector('.pimg');
    im.addEventListener('pointerdown',e=>{const src=pic.querySelector('img');startDrag(e,{pid:id,from:null,fin:cardFin[id],src:src&&src.src,origin:im})});
    if(fine&&!calm){
      c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;c.style.setProperty('--mx',px*100+'%');c.style.setProperty('--my',py*100+'%');if(document.body.classList.contains('dragging'))return;c.style.transform='perspective(900px) rotateY('+((px-.5)*10)+'deg) rotateX('+((.5-py)*8)+'deg) translateY(-6px)'});
      c.addEventListener('pointerleave',()=>{c.style.transform=''});
    }
  });
  observeReveals();
}

/* ---------- drag and drop kit ---------- */
let lastDrag=0;
const cartDrop=$('#cartDrop');
function mkGhost(p){const g=document.createElement('div');g.className='ghost-drag';g.innerHTML=p.src?'<img src="'+p.src+'" alt="">':iconSvg(byId(p.pid).k);document.body.append(g);return g}
function startDrag(e,payload){
  if(e.pointerType==='mouse'&&e.button!==0)return;
  if(e.pointerType==='touch'&&!e.target.closest('.grip'))return;
  const sx=e.clientX,sy=e.clientY;let on=false,ghost=null,last={x:sx,y:sy};
  const mv=ev=>{
    last={x:ev.clientX,y:ev.clientY};
    if(!on){if(Math.hypot(last.x-sx,last.y-sy)<7)return;on=true;ghost=mkGhost(payload);document.body.classList.add('dragging');wallHot(payload,true)}
    ev.preventDefault();
    ghost.style.transform='translate3d('+(last.x-64)+'px,'+(last.y-64)+'px,0) rotate(-7deg)';
    hover(last.x,last.y,payload);
  };
  const end=ev=>{
    removeEventListener('pointermove',mv);removeEventListener('pointerup',end);removeEventListener('pointercancel',end);
    if(!on)return;lastDrag=performance.now();
    document.body.classList.remove('dragging');
    drop(last.x,last.y,payload,ghost,ev.type==='pointercancel');
    wallHot(payload,false);
  };
  addEventListener('pointermove',mv,{passive:false});addEventListener('pointerup',end);addEventListener('pointercancel',end);
}
function hover(x,y,p){
  const t=document.elementFromPoint(x,y),over=!!(t&&t.closest('#cartDrop,#openCart'));
  cartDrop.classList.toggle('over',over);$('#openCart').classList.toggle('over',over);
  const n=t&&t.closest('#wallStage')?nearestSlot(byId(p.pid).k,x,y):null;
  slotEls.forEach((b,i)=>b.classList.toggle('near',i===n));
}
function ghostTo(g,x,y,scale,ms,remove=true){
  g.style.transition='transform '+ms+'ms cubic-bezier(.5,0,.8,.4),opacity '+ms+'ms';
  g.style.transform='translate3d('+(x-64)+'px,'+(y-64)+'px,0) scale('+scale+')';g.style.opacity=scale<.5?0:1;
  if(remove)setTimeout(()=>g.remove(),ms+30);
}
function drop(x,y,p,ghost,cancel){
  const t=document.elementFromPoint(x,y),it=byId(p.pid);
  slotEls.forEach(b=>b.classList.remove('near','lifting'));cartDrop.classList.remove('over');$('#openCart').classList.remove('over');
  if(!cancel&&t&&t.closest('#cartDrop,#openCart')&&p.from==null){
    const b=$('#openCart').getBoundingClientRect();ghostTo(ghost,b.left+b.width/2,b.top+b.height/2,.15,420);
    setTimeout(()=>addProduct(it,1,null,p.fin||0),380);return;
  }
  if(!cancel&&t&&t.closest('#wallStage')){
    const n=nearestSlot(it.k,x,y);
    if(n!=null){const r=slotEls[n].getBoundingClientRect();ghostTo(ghost,r.left+r.width/2,r.top+r.height/2,.9,180);
      setTimeout(()=>{if(p.from!=null&&p.from!==n)clearSlot(p.from);placeOrFill(n,p.pid)},150);return}
  }
  if(p.from!=null){ghostTo(ghost,x,y+40,.1,300);removePiece(p.from);return}
  const o=p.origin&&p.origin.getBoundingClientRect();
  if(o)ghostTo(ghost,o.left+o.width/2,o.top+o.height/2,.7,380);else ghostTo(ghost,x,y,.1,250);
}

/* ---------- wall designer ---------- */
const CS=84,AS=250,US=96,OFF=6;
const SL=[];
[[44,44,174,430],[206,44,494,430],[526,44,656,430]].forEach(([x0,y0,x1,y1])=>{
  [[x0,y0,0,0],[x1,y0,1,0],[x0,y1,0,1],[x1,y1,1,1]].forEach(([x,y,fx,fy])=>{
    const pad=.085*CS;
    SL.push({t:'corner',l:fx?x+OFF+pad-CS:x-OFF-pad,tp:fy?y+OFF+pad-CS:y-OFF-pad,s:CS,fx,fy});
  });
});
SL.push({t:'arch',l:350-AS/2,tp:156-AS/2,s:AS,fx:0,fy:1});
[109,350,591].forEach(cx=>SL.push({t:'urn',l:cx-US/2,tp:448-US,s:US,fx:0,fy:1}));
const placed=new Array(SL.length).fill(null);
const slotEls=[];
let wallFin=0,selCorner='acanthus',fillAll=false;
const slotsEl=$('#slots');
const SLOTNAME={corner:'corner',arch:'arch',urn:'urn'};
SL.forEach((s,i)=>{
  const b=document.createElement('button');b.className='slot t-'+s.t;b.dataset.i=i;
  b.style.cssText='left:'+(s.l/7)+'%;top:'+(s.tp/5.6)+'%;width:'+(s.s/7)+'%;height:'+(s.s/5.6)+'%';
  b.setAttribute('aria-label','Empty '+SLOTNAME[s.t]+' spot. Press to place the selected design.');
  b.innerHTML='<span class="gh"></span><span class="pc" style="transform:scale('+(s.fx?-1:1)+','+(s.fy?1:-1)+')"></span><span class="x" role="button" aria-label="Remove piece">×</span>';
  slotsEl.append(b);slotEls.push(b);
  b.addEventListener('click',e=>{
    if(performance.now()-lastDrag<300)return;
    if(e.target.closest('.x')){removePiece(i);return}
    if(!placed[i])placeOrFill(i,pidFor(s.t));
  });
  b.addEventListener('pointerdown',e=>{
    if(!placed[i]||e.target.closest('.x'))return;
    const img=b.querySelector('img');b.classList.add('lifting');
    startDrag(e,{pid:placed[i],from:i,fin:wallFin,src:img&&img.src,origin:b});
    const un=()=>{b.classList.remove('lifting');removeEventListener('pointerup',un)};addEventListener('pointerup',un);
  });
});
function pidFor(t){return t==='corner'?selCorner:t}
function nearestSlot(kind,x,y){
  let best=null,bd=1e9;
  SL.forEach((s,i)=>{if(s.t!==kind)return;const r=slotEls[i].getBoundingClientRect(),d=Math.hypot(x-(r.left+r.width/2),y-(r.top+r.height/2));if(d<bd){bd=d;best=i}});
  const W=$('#wallStage').getBoundingClientRect().width;
  return best!=null&&bd<Math.max(60,W*.15)?best:null;
}
function wallHot(p,on){const k=byId(p.pid).k;slotEls.forEach((b,i)=>b.classList.toggle('hot',on&&SL[i].t===k))}
function paintSlot(i){
  const b=slotEls[i],v=placed[i],pc=b.querySelector('.pc');b.classList.toggle('filled',!!v);
  if(v){const it=byId(v);pc.innerHTML=pic3(it,wallFin,'flat');b.setAttribute('aria-label',it.s0+' placed. Drag to move, or press the cross to remove.')}
  else{pc.innerHTML='';b.setAttribute('aria-label','Empty '+SLOTNAME[SL[i].t]+' spot. Press to place the selected design.')}
}
function popFx(i){
  const b=slotEls[i];b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');setTimeout(()=>b.classList.remove('pop'),850);
  if(calm||!b.animate)return;
  const el=b.querySelector('.pc').firstElementChild;
  el&&el.animate([{transform:'translateY(-40px) scale(1.55)',opacity:0},{transform:'translateY(4px) scale(.96)',opacity:1,offset:.6},{transform:'none',opacity:1}],{duration:680,easing:'cubic-bezier(.3,.9,.4,1)'});
  for(let k=0;k<9;k++){const sp=document.createElement('i');sp.className='sp';b.append(sp);const a=k/9*Math.PI*2,d=34+Math.random()*30;
    sp.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+Math.cos(a)*d+'px,'+Math.sin(a)*d+'px) scale(0)',opacity:0}],{duration:620+Math.random()*250,easing:'cubic-bezier(.2,.7,.3,1)'}).onfinish=()=>sp.remove()}
}
function place(i,pid,anim=true){
  const it=byId(pid);if(!it||SL[i].t!==it.k)return false;
  placed[i]=pid;paintSlot(i);if(anim)popFx(i);updateSummary();return true;
}
function placeOrFill(n,pid){
  const it=byId(pid);
  if(fillAll&&it.k==='corner'){let d=0;SL.forEach((s,i)=>{if(s.t==='corner'){setTimeout(()=>place(i,pid),d);d+=55}})}
  else place(n,pid);
}
function clearSlot(i){placed[i]=null;paintSlot(i);updateSummary()}
function removePiece(i){
  const b=slotEls[i];
  if(!calm&&b.animate){const pc=b.querySelector('.pc');pc.animate([{transform:'none',opacity:1},{transform:'translateY(18px) scale(.5)',opacity:0}],{duration:240,fill:'forwards'}).onfinish=()=>clearSlot(i)}else clearSlot(i);
}
function clearAll(){placed.forEach((v,i)=>{if(v)setTimeout(()=>removePiece(i),i*30)})}
function autoDress(){
  const seq=SL.map((s,i)=>i);let d=0;
  placed.forEach((v,i)=>{if(v){placed[i]=null;paintSlot(i)}});
  seq.forEach(i=>{setTimeout(()=>place(i,pidFor(SL[i].t)),d);d+=70});
}
function lines(){
  const cnt={};placed.forEach(p=>{if(p)cnt[p]=(cnt[p]||0)+1});
  return Object.entries(cnt).map(([pid,n])=>{const it=byId(pid),qty=it.k==='corner'?Math.ceil(n/4):n;return{pid,it,n,qty,price:it.p*qty}});
}
function updateSummary(){
  const L=lines(),tot=L.reduce((a,l)=>a+l.price,0),filled=placed.filter(Boolean).length;
  $('#sum').innerHTML=L.length?L.map(l=>'<li><span>'+esc(l.it.s0)+(l.it.k==='corner'?'s':'')+' × '+l.n+'<small>'+(l.it.k==='corner'?l.qty+(l.qty>1?' sets':' set')+' of 4':l.qty+' pc')+'</small></span><span>'+rupee(l.price)+'</span></li>').join(''):'<li class="none">Nothing placed yet. Drag a piece onto the wall.</li>';
  $('#wTotal').textContent=rupee(tot);$('#doneTxt').textContent=filled+' of '+SL.length+' spots';$('#meter').style.width=(filled/SL.length*100)+'%';$('#addWall').disabled=!filled;
}
function renderTray(){
  const tray=$('#tray');
  tray.innerHTML=HOME.map(id=>{const it=byId(id);return '<div class="ti" data-id="'+id+'" role="button" tabindex="0" aria-pressed="'+(id===selCorner)+'" title="'+esc(it.s0)+'"><span class="grip" aria-hidden="true">⋮⋮</span><span class="pic">'+pic3(it,wallFin,'card')+'</span><span>'+it.s0.split(' ')[0]+'</span></div>'}).join('');
  $$('#tray .ti').forEach(t=>{
    const id=t.dataset.id,it=byId(id);
    t.addEventListener('pointerdown',e=>{const im=t.querySelector('img');startDrag(e,{pid:id,from:null,fin:wallFin,src:im&&im.src,origin:t})});
    const sel=()=>{if(performance.now()-lastDrag<300)return;if(it.k==='corner'){selCorner=id;$$('#tray .ti').forEach(x=>x.setAttribute('aria-pressed',x.dataset.id===id));$('#selName').textContent=it.s0.split(' ')[0]}else toast(it.s0+': drag it onto the wall')};
    t.addEventListener('click',sel);t.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();sel()}});
  });
}
$('#wFins').innerHTML=FIN.map((f,i)=>'<button class="sw" aria-label="'+f.n+'" aria-pressed="'+(i===0)+'" style="background:'+f.hex+'"></button>').join('');
$$('#wFins .sw').forEach((b,i)=>b.onclick=()=>{wallFin=i;$$('#wFins .sw').forEach((x,j)=>x.setAttribute('aria-pressed',i===j));$('#finName').textContent=FIN[i].n;placed.forEach((v,k)=>v&&paintSlot(k));renderTray()});
$('#wPaint').innerHTML=PAINT.map((c,i)=>'<button class="sw" aria-label="'+c[0]+'" aria-pressed="'+(i===0)+'" style="background:'+c[1]+'"></button>').join('');
$$('#wPaint .sw').forEach((b,i)=>b.onclick=()=>{$$('#wPaint .sw').forEach((x,j)=>x.setAttribute('aria-pressed',i===j));$('#paintName').textContent=PAINT[i][0];$('#wallStage').style.setProperty('--wallc',PAINT[i][1])});
$('#fillAll').onclick=e=>{fillAll=!fillAll;e.currentTarget.setAttribute('aria-pressed',fillAll)};
$('#autoDress').onclick=autoDress;$('#clearWall').onclick=clearAll;
$('#addWall').onclick=e=>{lines().forEach(l=>add(l.pid+'-'+wallFin,l.it.n+', '+FIN[wallFin].n.toLowerCase(),l.it.p,l.qty,e.currentTarget,{pid:l.pid,finish:wallFin,colour:FIN[wallFin].n},true));toast('Your wall design is in the cart')};
/* centre ornament + auto-dress when the section arrives */
(function(){
  const NS='http://www.w3.org/2000/svg',host=$('#meds');if(!host)return;
  const mk=(n,a,par)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);(par||host).append(e);return e};
  function lotus(cx,cy,r,delay){
    const g=mk('g',{class:'med',style:'transition-delay:'+delay+'s'});
    for(let i=0;i<12;i++)mk('ellipse',{cx:cx,cy:cy-r*.62,rx:r*.17,ry:r*.4,transform:'rotate('+i*30+' '+cx+' '+cy+')',fill:i%2?'#F6D98F':'#E7B95A',stroke:'#B88A32','stroke-width':.9},g);
    for(let i=0;i<8;i++)mk('ellipse',{cx:cx,cy:cy-r*.36,rx:r*.1,ry:r*.24,transform:'rotate('+(i*45+22)+' '+cx+' '+cy+')',fill:'#FFF3D0',stroke:'#B88A32','stroke-width':.8},g);
    mk('circle',{cx:cx,cy:cy,r:r*.17,fill:'#D9A03A',stroke:'#8A6A24','stroke-width':1},g);
    mk('circle',{cx:cx,cy:cy,r:r*1.02,fill:'none',stroke:'#C29B4B','stroke-width':1.4,'stroke-dasharray':'2 4'},g);
  }
  lotus(350,312,36,.2);lotus(262,312,22,.6);lotus(438,312,22,.6);
  [[236,70],[464,70]].forEach(([x,y],i)=>{
    mk('path',{class:'vine',style:'transition-delay:'+(.8+i*.15)+'s',d:'M'+x+' '+y+'C'+(x+i*-0+16)+' 150 '+(x-16)+' 230 '+x+' 340',fill:'none',stroke:'#C29B4B','stroke-width':2.2,'stroke-linecap':'round'});
    for(let k=0;k<5;k++)mk('circle',{class:'med',style:'transition-delay:'+(1+k*.14)+'s',cx:x+(k%2?5:-5),cy:100+k*52,r:4.2,fill:'#E7B95A',stroke:'#B88A32'});
  });
  [[350,382],[262,382],[438,382]].forEach(([x,y],i)=>lotus(x,y,i?10:13,1.1));
  const wd=$('#wall-designer'),ca=$('#centerArt');
  const run=()=>{ca.classList.add('on');setTimeout(autoDress,calm?0:650)};
  if(!('IntersectionObserver' in window)){run();return}
  const o=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){o.disconnect();run()}},{threshold:.3});o.observe(wd);
})();
/* draw the rails on scroll */
(function(){
  const paths=$$('#rails path');paths.forEach(p=>{p.style.strokeDasharray=1;p.style.strokeDashoffset=calm?0:1});
  if(calm)return;
  const o=new IntersectionObserver(es=>{if(es[0].isIntersecting){o.disconnect();paths.forEach((p,i)=>{p.style.transition='stroke-dashoffset 1.6s cubic-bezier(.5,0,.2,1) '+(i%3)*.18+'s';p.style.strokeDashoffset=0})}},{threshold:.25});
  o.observe($('#wallStage'));
})();

/* ---------- cursor and magnet ---------- */
if(fine&&!calm&&window.gsap){
  const ring=$('#ring'), rx=gsap.quickTo(ring,'x',{duration:.35,ease:'power3'}), ry=gsap.quickTo(ring,'y',{duration:.35,ease:'power3'});
  addEventListener('pointermove',e=>{ring.style.opacity=1;rx(e.clientX);ry(e.clientY);ring.classList.toggle('big',!!e.target.closest('a,button,.pimg,.ti,.slot.filled'))},{passive:true});
  $$('.magnet').forEach(b=>{b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();gsap.to(b,{x:(e.clientX-r.left-r.width/2)*.18,y:(e.clientY-r.top-r.height/2)*.3,duration:.4})});b.addEventListener('pointerleave',()=>gsap.to(b,{x:0,y:0,duration:.7,ease:'elastic.out(1,.4)'}))});
}

/* ---------- scroll state ---------- */
let heroP=0;
const onScroll=()=>{
  $('header').classList.toggle('solid',page!=='home'||scrollY>40);
  const dh=document.documentElement.scrollHeight-innerHeight;$('#prog').style.transform='scaleX('+(dh>0?scrollY/dh:0)+')';
  if(page!=='home')return;
  const h=$('#hero').getBoundingClientRect();heroP=clamp(-h.top/Math.max(1,h.height-innerHeight),0,1);
};
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);
$('#temple');
new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){$('#temple').classList.add('built');o.disconnect()}},{threshold:.15}).observe($('#temple'));
const frz=$$('.frieze');
if(!calm)addEventListener('scroll',()=>frz.forEach(f=>f.style.backgroundPositionX=(-scrollY*.25)+'px'),{passive:true});

/* ---------- boot ---------- */
renderTrunk();renderCategories();renderCards();renderTray();updateSummary();applySettings();paintAcct();
addEventListener('hashchange',route);route();onScroll();

/* ---------- loader ---------- */
let loaded=false;
function finishLoader(){
  if(loaded)return;loaded=true;
  const L=$('#loader');L.classList.add('done');document.documentElement.classList.add('go');counters();
  setTimeout(()=>L.remove(),1200);
}
let lp=0;const lt=setInterval(()=>{lp=Math.min(92,lp+4+Math.random()*7);$('#ldNum').textContent=Math.round(lp);$('#ldRing').style.strokeDashoffset=289*(1-lp/100)},90);
let dl=false;const doneLoad=()=>{if(dl)return;dl=true;clearInterval(lt);const n=$('#ldNum'),r=$('#ldRing');if(n){n.textContent=100;r.style.strokeDashoffset=0}setTimeout(finishLoader,calm?0:380)};
setTimeout(doneLoad,6000);

/* ---------- Three.js ---------- */
requestAnimationFrame(()=>setTimeout(()=>{try{init3D()}catch(err){console.warn('3D preview unavailable',err)}doneLoad()},60));

function init3D(){
if(!window.THREE)return;
const T=THREE, V=(x,y,z=0)=>new T.Vector3(x,y,z);

function makeRenderer(canvas){
  const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio,1.75));r.outputEncoding=T.sRGBEncoding;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;r.localClippingEnabled=true;r.setClearColor(0xffffff,0);
  return r;
}
/* a bright warm studio: soft boxes plus a brown floor bounce so gold looks like gold on a light page */
function envFor(r){
  const s=new T.Scene();s.background=new T.Color(0xcdb68c);
  const panel=(col,k,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(col).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  panel(0xffffff,4,-6,5,5,5,8);panel(0xffe2b0,2.4,7,1,3,3,9);panel(0xffffff,1.8,0,9,0,9,9);panel(0x7a5226,1,0,-7,2,12,6);panel(0xfff6e4,1.4,0,2,-8,12,6);
  const p=new T.PMREMGenerator(r);const t=p.fromScene(s,.04).texture;p.dispose();return t;
}
let SN=70,SM=10;
function stroke(pts,r0,r1,mat){
  const curve=new T.CatmullRomCurve3(pts),N=SN,M=SM,pos=[],idx=[];
  const F=curve.computeFrenetFrames(N,false);
  for(let i=0;i<=N;i++){const u=i/N,p=curve.getPointAt(u),rad=r0+(r1-r0)*u;for(let j=0;j<=M;j++){const a=j/M*Math.PI*2,n=F.normals[i],b=F.binormals[i];pos.push(p.x+rad*(Math.cos(a)*n.x+Math.sin(a)*b.x),p.y+rad*(Math.cos(a)*n.y+Math.sin(a)*b.y),p.z+rad*(Math.cos(a)*n.z+Math.sin(a)*b.z))}}
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;idx.push(a,b,a+1,b,b+1,a+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  const grp=new T.Group();grp.add(new T.Mesh(g,mat));
  [[0,r0],[1,r1]].forEach(([u,r])=>{const s=new T.Mesh(new T.SphereGeometry(r*1.15,14,10),mat);s.position.copy(curve.getPointAt(u));grp.add(s)});
  return grp;
}
function spiral(cx,cy,R,a0,turns,dir,z){const out=[];for(let i=0;i<=22;i++){const u=i/22,a=a0+dir*u*turns*Math.PI*2,r=R*(1-.75*u);out.push(V(cx+Math.cos(a)*r,cy+Math.sin(a)*r,z))}return out}
function leaf(len,wid,mat){
  const s=new T.Shape();s.moveTo(0,0);s.bezierCurveTo(wid,len*.2,wid*.9,len*.7,0,len);s.bezierCurveTo(-wid*.9,len*.7,-wid,len*.2,0,0);
  const g=new T.ExtrudeGeometry(s,{depth:.03,bevelEnabled:true,bevelThickness:.05,bevelSize:.035,bevelSegments:3,curveSegments:20});
  const m=new T.Group();m.add(new T.Mesh(g,mat));m.add(stroke([V(0,.04,.1),V(wid*.08,len*.5,.13),V(0,len*.88,.09)],.032,.008,mat));return m;
}
function arm(style,mat){
  const g=new T.Group();
  const rail=(y,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(3.1,h,d),mat);m.position.set(1.55,y,d/2-.05);g.add(m)};
  rail(0,.14,.16);rail(.17,.045,.09);
  if(style===2){
    const wave=[];for(let i=0;i<=24;i++){const x=.3+i/24*2.4;wave.push(V(x,.46+Math.sin(i/24*Math.PI*4)*.17*(1-i/40),.12))}
    g.add(stroke(wave,.085,.025,mat));g.add(stroke(spiral(2.74,.4,.2,Math.PI,1.3,-1,.12),.04,.015,mat));
    for(let i=0;i<7;i++){const b=new T.Mesh(new T.SphereGeometry(.055,14,10),mat);b.position.set(.55+i*.32,.3,.1);g.add(b)}
  }else{
    g.add(stroke([V(.3,.3,.1),V(.7,.36,.16),V(1.12,.5,.18)].concat(spiral(1.2,.72,.38,-Math.PI/2.3,1.35,1,.16).slice(2)),.11,.028,mat));
    g.add(stroke([V(1.05,.42,.08),V(1.6,.27,.1),V(2.1,.34,.11)].concat(spiral(2.28,.46,.2,-Math.PI/1.7,1.25,1,.1).slice(2)),.065,.02,mat));
    g.add(stroke([V(2.2,.24,.06),V(2.65,.24,.08),V(2.95,.3,.07)],.045,.01,mat));
    if(style===0)[[.55,.42,.75,-.75],[1.55,.34,.55,-1.0],[.7,.55,.6,-.25]].forEach(([x,y,l,rz])=>{const f=leaf(l,l*.26,mat);f.position.set(x,y,.02);f.rotation.z=rz;g.add(f)});
  }
  return g;
}
function corner(style,mat){
  const g=new T.Group(),a=arm(style,mat),b=arm(style,mat);
  b.rotation.set(0,Math.PI,Math.PI/2);b.scale.z=-1;g.add(a,b);
  const petals=style===1?[-.7,-.35,0,.35,.7]:style===0?[-.3,0,.3]:[0];
  petals.forEach(o=>{const l=leaf(1.15-Math.abs(o)*.55,.19,mat);l.position.set(.24,.24,.08);l.rotation.z=-Math.PI/4+o;g.add(l)});
  const boss=new T.Mesh(new T.SphereGeometry(.2,28,18),mat);boss.position.set(.12,.12,.14);boss.scale.z=.7;g.add(boss);
  const ring=new T.Mesh(new T.TorusGeometry(.27,.045,12,36),mat);ring.position.set(.12,.12,.1);g.add(ring);
  g.children.forEach(c=>{c.position.x-=1.15;c.position.y-=1.15});
  return g;
}
/* a fluted classical urn, turned on a lathe */
function urn(mat){
  const g=new T.Group();
  const prof=[[0,0],[.66,0],[.66,.12],[.54,.2],[.5,.32],[.3,.46],[.24,.66],[.36,.84],[.72,1.16],[.94,1.56],[.98,1.9],[.86,2.24],[.58,2.46],[.46,2.62],[.46,2.74],[.66,2.84],[.7,2.96],[.62,3.02],[0,3.02]].map(([r,y])=>new T.Vector2(r,y));
  const pts=new T.SplineCurve(prof).getPoints(180).map(p=>new T.Vector2(Math.max(0,p.x),p.y));
  const lg=new T.LatheGeometry(pts,96),p=lg.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i);if(y>.85&&y<2.3){const a=Math.atan2(z,x),f=1-.05*Math.pow(Math.abs(Math.sin(a*8)),.7);p.setX(i,x*f);p.setZ(i,z*f)}}
  lg.computeVertexNormals();g.add(new T.Mesh(lg,mat));
  const band=new T.Mesh(new T.TorusGeometry(.97,.05,12,72),mat);band.rotation.x=Math.PI/2;band.position.y=2.34;g.add(band);
  [-1,1].forEach(sx=>g.add(stroke([V(sx*.8,2.0,0),V(sx*1.3,2.15,0),V(sx*1.42,2.7,0),V(sx*.62,2.78,0)],.075,.05,mat)));
  return g;
}
/* a half-round arch with a keystone and beading */
function arch(mat){
  const g=new T.Group(),Ro=1.75,Ri=1.3;
  const s=new T.Shape();s.absarc(0,0,Ro,0,Math.PI,false);s.lineTo(-Ri,0);s.absarc(0,0,Ri,Math.PI,0,true);s.lineTo(Ro,0);
  g.add(new T.Mesh(new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:true,bevelThickness:.05,bevelSize:.05,bevelSegments:3,curveSegments:72}),mat));
  for(let i=1;i<30;i++){const a=i/30*Math.PI,b=new T.Mesh(new T.TorusGeometry(.085,.035,10,18),mat);b.position.set(Math.cos(a)*(Ro+.02),Math.sin(a)*(Ro+.02),.2);g.add(b)}
  for(let i=1;i<26;i++){const a=i/26*Math.PI,b=new T.Mesh(new T.SphereGeometry(.05,10,8),mat);b.position.set(Math.cos(a)*(Ri-.02),Math.sin(a)*(Ri-.02),.36);g.add(b)}
  const key=new T.Mesh(new T.CylinderGeometry(.34,.24,.7,4,1),mat);key.rotation.set(0,Math.PI/4,0);key.scale.set(1,1,.5);key.position.set(0,Ro-.05,.2);g.add(key);
  const lf=leaf(.9,.24,mat);lf.position.set(0,Ro+.28,.3);g.add(lf);
  [-1,1].forEach(sx=>{const f=new T.Mesh(new T.BoxGeometry(.62,.3,.5),mat);f.position.set(sx*(Ri+Ro)/2,-.15,.12);g.add(f)});
  return g;
}
function fit(obj,size){
  const box=new T.Box3().setFromObject(obj),c=box.getCenter(new T.Vector3()),s=box.getSize(new T.Vector3());
  const k=size/Math.max(s.x,s.y,s.z),inner=new T.Group(),pivot=new T.Group();
  obj.position.sub(c);inner.add(obj);inner.scale.setScalar(k);pivot.add(inner);return pivot;
}
const build=(it,mat)=>it.k==='corner'?corner(it.s,mat):it.k==='urn'?urn(mat):arch(mat);
const matOf=f=>{const F=FIN[f]||FIN[0];return new T.MeshStandardMaterial({color:F.col,metalness:F.m,roughness:F.r,envMapIntensity:1.1})};

/* product pictures rendered from the same 3D models */
function makeThumbs(){
  const c=document.createElement('canvas'),R=makeRenderer(c);R.setPixelRatio(1);R.setSize(440,440,false);
  const scene=new T.Scene();scene.environment=envFor(R);const cam=new T.PerspectiveCamera(30,1,.1,50);cam.position.z=8;
  scene.add(new T.HemisphereLight(0xfff0da,0x8a6a40,.45));const k=new T.DirectionalLight(0xffffff,.9);k.position.set(-3,4,6);scene.add(k);
  const cache={};
  return (it,f,view)=>{
    if(!it||!['corner','arch','urn'].includes(it.k))return null;
    const key=it.id+'-'+f+'-'+view;if(cache[key])return cache[key];
    const mat=matOf(f),o=fit(build(it,mat),3.5);
    if(view==='card')o.rotation.set(-.12,-.3,0);
    scene.add(o);R.render(scene,cam);const url=c.toDataURL('image/png');
    scene.remove(o);o.traverse(x=>x.geometry&&x.geometry.dispose());mat.dispose();return cache[key]=url;
  };
}

/* ---- hero: a walk through a palace ---- */
const hTris=$('#hTris'),hFps=$('#hFps'),hScan=$('#hScan');
function marbleTex(){
  const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
  g.fillStyle='#f1eadb';g.fillRect(0,0,512,512);
  let sd=7;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let i=0;i<34;i++){g.strokeStyle='rgba('+(150+r()*40|0)+',125,96,'+(.05+r()*.13)+')';g.lineWidth=.5+r()*2.2;g.beginPath();let x=r()*512,y=r()*512;g.moveTo(x,y);for(let k=0;k<14;k++){x+=(r()-.35)*46;y+=(r()-.5)*46;g.lineTo(x,y)}g.stroke()}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;return t;
}
function column(stone,gilt){
  const g=new T.Group(),H=5.2,R=.46;
  const sg=new T.CylinderGeometry(R*.84,R,H,96,16,true),p=sg.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i),a=Math.atan2(z,x),u=y/H+.5,flute=1-.085*Math.pow(Math.abs(Math.sin(a*10)),.6),sw=1+.035*Math.sin(u*Math.PI);p.setX(i,x*flute*sw);p.setZ(i,z*flute*sw)}
  sg.computeVertexNormals();
  const add=(geo,y,m=stone)=>{const o=new T.Mesh(geo,m);o.position.y=y;g.add(o);return o};
  add(sg,H/2+.62);
  add(new T.BoxGeometry(1.45,.28,1.45),.14);
  [[.55,.13,.4],[.5,.05,.53],[.48,.07,.6]].forEach(([r,t,y],i)=>{const o=add(new T.TorusGeometry(r,t,16,48),y,i===1?gilt:stone);o.rotation.x=Math.PI/2});
  const top=H+.62;
  const neck=add(new T.TorusGeometry(.41,.045,12,48),top,gilt);neck.rotation.x=Math.PI/2;
  add(new T.CylinderGeometry(.55,.38,.8,32),top+.4);
  [[12,.05,.5,.42,0],[8,.28,.55,.45,.39]].forEach(([n,y,len,rad,off])=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2+off,h=new T.Group(),l=leaf(len,.13,stone);l.position.z=rad;l.rotation.x=.24;h.add(l);h.rotation.y=a;h.position.y=top+y;g.add(h)}});
  add(new T.BoxGeometry(1.35,.17,1.35),top+.9);add(new T.BoxGeometry(1.48,.06,1.48),top+1.01,gilt);
  return g;
}
function tileTex(){
  const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');
  g.fillStyle='#FCEFD2';g.fillRect(0,0,512,512);
  const dia=(cx,cy,r,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(cx,cy-r);g.lineTo(cx+r,cy);g.lineTo(cx,cy+r);g.lineTo(cx-r,cy);g.closePath();g.fill()};
  dia(256,256,250,'#E56A52');dia(256,256,200,'#FCEFD2');dia(256,256,178,'#22AE9E');
  g.fillStyle='#F3C25A';g.beginPath();for(let i=0;i<16;i++){const a=i/16*Math.PI*2-Math.PI/2,r=i%2?64:140;g.lineTo(256+Math.cos(a)*r,256+Math.sin(a)*r)}g.closePath();g.fill();
  g.fillStyle='#FCEFD2';g.beginPath();g.arc(256,256,40,0,7);g.fill();g.fillStyle='#DB5A92';g.beginPath();g.arc(256,256,21,0,7);g.fill();
  [[0,0],[512,0],[0,512],[512,512]].forEach(([x,y])=>{g.fillStyle='#DB5A92';g.beginPath();g.arc(x,y,74,0,7);g.fill();g.fillStyle='#FCEFD2';g.beginPath();g.arc(x,y,50,0,7);g.fill();g.fillStyle='#F3C25A';g.beginPath();g.arc(x,y,24,0,7);g.fill()});
  g.strokeStyle='#D4A64A';g.lineWidth=5;g.strokeRect(2.5,2.5,507,507);
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=8;return t;
}
function carpetTex(){
  const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d');
  g.fillStyle='#D9506B';g.fillRect(0,0,256,512);
  g.fillStyle='#F3C25A';g.fillRect(0,0,14,512);g.fillRect(242,0,14,512);
  g.fillStyle='#FCEFD2';g.fillRect(20,0,7,512);g.fillRect(229,0,7,512);
  g.fillStyle='#22AE9E';g.fillRect(32,0,5,512);g.fillRect(219,0,5,512);
  const dia=(cx,cy,r,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(cx,cy-r);g.lineTo(cx+r,cy);g.lineTo(cx,cy+r);g.lineTo(cx-r,cy);g.closePath();g.fill()};
  dia(128,256,104,'#FCEFD2');dia(128,256,84,'#22AE9E');dia(128,256,56,'#F3C25A');g.fillStyle='#D9506B';g.beginPath();g.arc(128,256,22,0,7);g.fill();
  [0,512].forEach(y=>{dia(128,y,60,'#FCEFD2');dia(128,y,40,'#F3C25A')});
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=8;return t;
}
function hero(){
  const canvas=$('#heroGL');
  const R=makeRenderer(canvas),scene=new T.Scene();scene.environment=envFor(R);scene.fog=new T.Fog(0xF6EBDD,5,24);
  const cam=new T.PerspectiveCamera(38,1,.1,220);
  const FLOOR=-4,lite=!fine||(navigator.hardwareConcurrency||8)<=4;
  const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,back=k=>1+2.70158*Math.pow(k-1,3)+1.70158*Math.pow(k-1,2);
  const marble=marbleTex();marble.repeat.set(.07,.07);const mcol=marbleTex();
  /* every coloured surface starts ivory and is washed with colour layer by layer */
  const NEUTRAL=new T.Color(0xF4ECDC),tints=[],ors=[];
  const tint=(m,c,L)=>{tints.push({m,to:new T.Color(c),L,last:-1});return m};
  const stone=(c,L)=>tint(new T.MeshStandardMaterial({map:marble,color:NEUTRAL.clone(),roughness:.5,metalness:.03,envMapIntensity:.28}),c,L);
  const colM=(c,L)=>tint(new T.MeshStandardMaterial({map:mcol,color:NEUTRAL.clone(),roughness:.42,metalness:.04,envMapIntensity:.28}),c,L);
  const plain=(c,L)=>tint(new T.MeshStandardMaterial({color:NEUTRAL.clone(),roughness:.8}),c,L);
  const gilt=new T.MeshStandardMaterial({color:0xdcae55,roughness:.28,metalness:1,envMapIntensity:1.15});
  /* ornaments and mouldings are registered here and appear one by one, like magic */
  const reg=(o,L,kind,delay,ex)=>{o.visible=kind==='tube';ors.push(Object.assign({o,L,kind,delay,fired:false,s:o.scale.clone()},ex||{}));return o};
  /* sparkles */
  const SP=300,spPos=new Float32Array(SP*3).fill(-999),spVel=new Float32Array(SP*3),spLife=new Float32Array(SP);let spI=0;
  const spGeo=new T.BufferGeometry();spGeo.setAttribute('position',new T.BufferAttribute(spPos,3));
  const sparks=new T.Points(spGeo,new T.PointsMaterial({color:0xF2B93A,size:.32,transparent:true,opacity:.95,depthWrite:false}));sparks.frustumCulled=false;scene.add(sparks);
  const burst=(x,y,z,n)=>{for(let i=0;i<n;i++){const k=spI++%SP;spPos[k*3]=x;spPos[k*3+1]=y;spPos[k*3+2]=z;const a=Math.random()*Math.PI*2,b=Math.random()*Math.PI-Math.PI/2,v=1.5+Math.random()*3.5;spVel[k*3]=Math.cos(a)*Math.cos(b)*v;spVel[k*3+1]=Math.sin(b)*v+1;spVel[k*3+2]=Math.sin(a)*Math.cos(b)*v;spLife[k]=1}};

  /* floor: plain stone first, then a tiled mosaic and a woven carpet fade in */
  const floor=new T.Mesh(new T.PlaneGeometry(140,170),new T.MeshStandardMaterial({color:0xF1E4C8,roughness:.4,metalness:.1,envMapIntensity:.4}));floor.rotation.x=-Math.PI/2;floor.position.set(0,FLOOR,-40);scene.add(floor);
  const tt=tileTex();tt.repeat.set(20,24);
  const overlay=(geo,map,y)=>{const m=new T.Mesh(geo,new T.MeshStandardMaterial({map,roughness:.4,metalness:.08,envMapIntensity:.4,transparent:true,opacity:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(0,y,-40);scene.add(m);return m};
  const tiles=overlay(new T.PlaneGeometry(140,170),tt,FLOOR+.012);
  const ct=carpetTex();ct.repeat.set(1,15.2);
  const carpetBase=new T.Mesh(new T.PlaneGeometry(5.6,170),plain(0xD9506B,0));carpetBase.rotation.x=-Math.PI/2;carpetBase.position.set(0,FLOOR+.02,-40);scene.add(carpetBase);
  const carpet=overlay(new T.PlaneGeometry(5.6,170),ct,FLOOR+.03);

  /* the carved corner, built once and cloned everywhere */
  SN=22;SM=6;const base=fit(corner(0,gilt),1);
  const putCorner=(parent,x,y,z,sx,sy,sz)=>{const c=base.clone();c.scale.set(sz*sx,sz*sy,sz);c.position.set(x+sx*sz/2,y+sy*sz/2,z);parent.add(c);return c};
  function frame(parent,x0,x1,y0,y1,z,cs,L,d0,field){
    const t=.16;let n=0;
    if(field){const f=new T.Mesh(new T.BoxGeometry(x1-x0,y1-y0,.06),plain(field,L));f.position.set((x0+x1)/2,(y0+y1)/2,z+.03);parent.add(f)}
    [[(x0+x1)/2,y0,x1-x0,t,'x'],[(x0+x1)/2,y1,x1-x0,t,'x']].forEach(([x,y,w,h,ax])=>{const m=new T.Mesh(new T.BoxGeometry(w,h,.18),gilt);m.position.set(x,y,z+.05);parent.add(m);reg(m,L,'rail',d0+(n++)*.03,{axis:ax})});
    [x0,x1].forEach(x=>{const m=new T.Mesh(new T.BoxGeometry(t,y1-y0,.18),gilt);m.position.set(x,(y0+y1)/2,z+.05);parent.add(m);reg(m,L,'rail',d0+(n++)*.03,{axis:'y'})});
    if(cs>0)[[x0,y0,1,1],[x1,y0,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]].forEach(([x,y,sx,sy],i)=>reg(putCorner(parent,x-sx*.1,y-sy*.1,z+.12,sx,sy,cs),L,'pop',d0+.3+i*.07,{spin:sx*sy*.9}));
  }
  const archPts=(Rx,Ry,sp,n,seg)=>{const o=[];for(let i=0;i<=seg;i++){const th=i/seg*Math.PI,g=Math.abs(Math.sin(n*th)),r=1-.09*(1-Math.pow(g,.6));o.push([Math.cos(th)*Rx*r,sp+Math.sin(th)*Ry*r])}return o};
  function lotus(parent,x,y,z,r,L,d){
    const g=new T.Group();
    for(let i=0;i<12;i++){const l=leaf(r,r*.3,gilt),h=new T.Group();l.rotation.x=-.25;h.add(l);h.rotation.z=i/12*Math.PI*2;g.add(h)}
    for(let i=0;i<8;i++){const l=leaf(r*.58,r*.2,gilt),h=new T.Group();l.rotation.x=-.35;h.add(l);h.rotation.z=(i+.5)/8*Math.PI*2;h.position.z=.08;g.add(h)}
    const bs=new T.Mesh(new T.SphereGeometry(r*.18,20,14),gilt);bs.position.z=.12;bs.scale.z=.7;g.add(bs);
    const rg=new T.Mesh(new T.TorusGeometry(r*1.06,.045,8,48),gilt);g.add(rg);
    g.position.set(x,y,z);parent.add(g);reg(g,L,'pop',d,{spin:Math.PI*.7});
  }
  /* fills the empty side panels: a cusped niche with a lotus inside, a rosette above and beaded edges */
  function panelDecor(parent,x0,x1,y0,y1,L,d,accent){
    const z=0,cx=(x0+x1)/2,Rx=(x1-x0)/2-.9,sp=y0+(y1-y0)*.34,Ry=Rx*1.15,fl=y0+.9;
    const pts=archPts(Rx,Ry,sp,7,90);
    const sh=new T.Shape();sh.moveTo(pts[0][0],fl);pts.forEach(q=>sh.lineTo(q[0],q[1]));sh.lineTo(pts[pts.length-1][0],fl);sh.closePath();
    const fill=new T.Mesh(new T.ShapeGeometry(sh),plain(accent,L));fill.position.set(cx,0,z+.075);parent.add(fill);
    const line=[V(pts[0][0],fl,0)].concat(pts.map(q=>V(q[0],q[1],0)),[V(pts[pts.length-1][0],fl,0)]);
    const tb=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(line),240,.08,8,false),gilt);tb.position.set(cx,0,z+.11);parent.add(tb);reg(tb,L,'tube',d);
    lotus(parent,cx,sp+Ry*.38,z+.13,Rx*.62,L,d+.2);
    const topSpace=y1-(sp+Ry);lotus(parent,cx,sp+Ry+topSpace*.5,z+.12,Math.min(Rx*.5,topSpace*.32),L,d+.3);
    const bead=new T.SphereGeometry(.1,10,8);let n=0;
    [x0+.38,x1-.38].forEach(x=>{for(let y=y0+.9;y<y1-.6;y+=.62){const b=new T.Mesh(bead,gilt);b.position.set(x,y,z+.12);parent.add(b);reg(b,L,'pop',d+.34+(n++%8)*.01)}});
    for(let x=cx-Rx*.8;x<=cx+Rx*.81;x+=Rx*.4){const b=new T.Mesh(bead,gilt);b.position.set(x,y0+.5,z+.12);parent.add(b);reg(b,L,'pop',d+.34)}
  }
  function dome(parent,x,y,z,r,h,L){
    const g=new T.Group();
    const drum=new T.Mesh(new T.CylinderGeometry(r*1.02,r*1.1,h*.5,48),stone(PAL[0].wall,L));drum.position.y=h*.25;g.add(drum);
    const d=new T.Mesh(new T.SphereGeometry(r,56,28,0,Math.PI*2,0,Math.PI/2),gilt);d.scale.y=1.28;d.position.y=h*.5;g.add(d);
    const rim=new T.Mesh(new T.TorusGeometry(r*1.02,.09,10,64),gilt);rim.rotation.x=Math.PI/2;rim.position.y=h*.5;g.add(rim);
    const top=h*.5+r*1.28;
    for(let i=0;i<10;i++){const a=i/10*Math.PI*2,p=new T.Mesh(new T.ConeGeometry(r*.09,r*.32,8),gilt);p.position.set(Math.cos(a)*r*.17,top+r*.06,Math.sin(a)*r*.17);p.rotation.set(Math.sin(a)*.5,0,-Math.cos(a)*.5);g.add(p)}
    const fin=new T.Mesh(new T.SphereGeometry(r*.12,16,12),gilt);fin.position.y=top+r*.18;g.add(fin);
    const sp=new T.Mesh(new T.ConeGeometry(r*.04,r*.8,12),gilt);sp.position.y=top+r*.62;g.add(sp);
    g.position.set(x,y,z);parent.add(g);
  }
  const pill=colM(0xFFEFD0,0),cream0=stone(0xFFF1D6,0);
  function chhatri(parent,x,y,z,sc){
    const g=new T.Group();g.scale.setScalar(sc||1);
    const b=new T.Mesh(new T.BoxGeometry(2.4,.3,2.4),cream0);b.position.y=.15;g.add(b);
    [[-.9,-.9],[.9,-.9],[-.9,.9],[.9,.9]].forEach(([a,c])=>{const p=new T.Mesh(new T.CylinderGeometry(.12,.14,2.2,16),pill);p.position.set(a,1.4,c);g.add(p)});
    const r=new T.Mesh(new T.BoxGeometry(2.5,.2,2.5),gilt);r.position.y=2.6;g.add(r);
    dome(g,0,2.7,0,1.1,.7,0);g.position.set(x,y,z);parent.add(g);
  }
  function lantern(x,y,z){
    const g=new T.Group(),c=new T.Mesh(new T.CylinderGeometry(.02,.02,3,6),gilt);c.position.y=1.5;g.add(c);
    const bell=new T.Mesh(new T.LatheGeometry([[0,0],[.5,.05],[.62,.3],[.42,.9],[.18,1.15],[0,1.2]].map(([r,yy])=>new T.Vector2(r,yy)),32),gilt);bell.rotation.x=Math.PI;bell.position.y=.6;g.add(bell);
    const glow=new T.Mesh(new T.SphereGeometry(.26,16,12),new T.MeshBasicMaterial({color:0xffe6a0}));glow.position.y=-.05;g.add(glow);
    const ring=new T.Mesh(new T.TorusGeometry(.62,.04,8,36),gilt);ring.rotation.x=Math.PI/2;ring.position.y=.3;g.add(ring);
    g.position.set(x,y,z);scene.add(g);return g;
  }
  /* a Rajput palace skyline: stepped tiers rising to the centre, arched jharokhas, moulded panels, chhatris and kalash */
  function rajRoof(A){
    const gilt2=gilt;
    function niche(cx,y0,w,h,d,acc){
      const pts=archPts(w/2,h*.42,y0+h*.58,5,50),sh=new T.Shape();
      sh.moveTo(pts[0][0],y0);pts.forEach(q=>sh.lineTo(q[0],q[1]));sh.lineTo(pts[pts.length-1][0],y0);sh.closePath();
      const f=new T.Mesh(new T.ShapeGeometry(sh),plain(acc,0));f.position.set(cx,0,.06);A.add(f);
      const ln=[V(pts[0][0],y0,0)].concat(pts.map(q=>V(q[0],q[1],0)),[V(pts[pts.length-1][0],y0,0)]);
      const tb=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ln),120,.06,8,false),gilt2);tb.position.set(cx,0,.1);A.add(tb);reg(tb,0,'tube',d);
      const bal=new T.Mesh(new T.BoxGeometry(w+.5,.12,.5),gilt2);bal.position.set(cx,y0-.02,.2);A.add(bal);reg(bal,0,'rail',d+.05,{axis:'x'});
    }
    function tier(W,y0,h,panels,col,acc,d,cs){
      const m=new T.Mesh(new T.BoxGeometry(W,h,1),stone(col,0));m.position.set(0,y0+h/2,-.5);A.add(m);
      const cor=new T.Mesh(new T.BoxGeometry(W+.5,.22,.7),gilt2);cor.position.set(0,y0+h+.11,-.35);A.add(cor);reg(cor,0,'rail',d,{axis:'x'});
      const pl=new T.Mesh(new T.BoxGeometry(W+.4,.16,.6),gilt2);pl.position.set(0,y0+.08,-.3);A.add(pl);reg(pl,0,'rail',d+.03,{axis:'x'});
      const pw=W/panels;
      for(let i=0;i<panels;i++){const cx=-W/2+pw*(i+.5);
        frame(A,cx-pw/2+.25,cx+pw/2-.25,y0+.3,y0+h-.2,0,cs,0,d+.1+i*.04);
        niche(cx,y0+.55,Math.min(1.5,pw-1.3),h-.95,d+.15+i*.04,acc);}
      const mm=stone(0xFFF1D6,0);
      for(let x=-W/2+.4;x<W/2;x+=.8){const c=new T.Mesh(new T.ConeGeometry(.3,.6,4),mm);c.rotation.y=Math.PI/4;c.position.set(x,y0+h+.5,-.4);A.add(c)}
    }
    tier(16,9,1.9,5,0xF2B49C,0x22AE9E,.15,0);
    tier(10.4,10.9,1.8,3,0xF7C9A8,0xDB5A92,.3,lite?0:.7);
    tier(5.4,12.7,1.6,1,0xFFE3B8,0x22AE9E,.45,lite?0:.8);
    /* crown: flat gilt roof, kalash and pennant */
    const roof=new T.Mesh(new T.BoxGeometry(6,.25,1.5),gilt2);roof.position.set(0,14.45,-.4);A.add(roof);
    const kal=new T.Group(),bw=new T.Mesh(new T.LatheGeometry([[0,0],[.45,.1],[.7,.5],[.55,.9],[.25,1.1],[.3,1.35],[0,1.5]].map(([r,y])=>new T.Vector2(r,y)),28),gilt2);kal.add(bw);
    const sp=new T.Mesh(new T.ConeGeometry(.06,1.1,10),gilt2);sp.position.y=2;kal.add(sp);
    kal.position.set(0,14.55,-.4);A.add(kal);
    [-2.4,2.4].forEach(x=>{const k=kal.clone();k.scale.setScalar(.6);k.position.set(x,14.55,-.4);A.add(k)});
    /* chhatris stepping up from the ends */
    [-7.2,7.2].forEach(x=>chhatri(A,x,10.9,-.4,.62));
    [-4.4,4.4].forEach(x=>chhatri(A,x,12.7,-.4,.5));
    [-8.4,8.4].forEach(x=>{const k=kal.clone();k.scale.setScalar(.7);k.position.set(x,10.9,-.4);A.add(k)});
  }
  function wall(z,o,L){
    const g=new T.Group(),D=1.1,W=o.W,top=o.top;
    const sh=new T.Shape();sh.moveTo(-W/2,FLOOR);sh.lineTo(W/2,FLOOR);sh.lineTo(W/2,top);sh.lineTo(-W/2,top);sh.closePath();
    let pts=null;
    if(o.Rx){
      pts=archPts(o.Rx,o.Ry,o.sp,9,150);
      const hole=new T.Path();hole.moveTo(pts[0][0],FLOOR);pts.forEach(q=>hole.lineTo(q[0],q[1]));hole.lineTo(pts[pts.length-1][0],FLOOR);hole.closePath();sh.holes.push(hole);
    }
    const slab=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:D,bevelEnabled:false}),stone(o.col,L));slab.position.z=-D;g.add(slab);
    if(pts){
      const line=[V(pts[0][0],FLOOR,.05)].concat(pts.map(q=>V(q[0],q[1],.05)),[V(pts[pts.length-1][0],FLOOR,.05)]);
      const t1=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(line),420,.1,8,false),gilt);g.add(t1);reg(t1,L,'tube',0);
      const out=archPts(o.Rx+.7,o.Ry+.7,o.sp,0,80).map(q=>V(q[0],q[1],.03));
      const t2=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(out[0].x,FLOOR,.03)].concat(out,[V(out[out.length-1].x,FLOOR,.03)])),200,.06,8,false),gilt);g.add(t2);reg(t2,L,'tube',.05);
      const cm=colM(o.colc,L);
      [-1,1].forEach(sx=>{const c=column(cm,gilt);c.scale.setScalar(1.2);c.position.set(sx*(o.Rx+1.6),FLOOR,.55);g.add(c)});
    }
    /* cornice with dentils, and a moulded plinth */
    const cor=new T.Group(),st=new T.Mesh(new T.BoxGeometry(W,.3,.55),gilt);st.position.set(0,top-.15,.1);cor.add(st);
    const dm=stone(0xFFF1D6,L);for(let x=-W/2+.6;x<W/2;x+=.9){const d=new T.Mesh(new T.BoxGeometry(.5,.4,.4),dm);d.position.set(x,top-.65,.1);cor.add(d)}
    g.add(cor);reg(cor,L,'rail',.08,{axis:'x'});
    const pl=new T.Group(),p1=new T.Mesh(new T.BoxGeometry(W,.3,.4),gilt),p2=new T.Mesh(new T.BoxGeometry(W,.16,.56),gilt);p1.position.set(0,FLOOR+.15,.1);p2.position.set(0,FLOOR+.46,.12);pl.add(p1,p2);
    g.add(pl);reg(pl,L,'rail',.12,{axis:'x'});
    g.position.z=z;scene.add(g);return g;
  }
  const PAL=[{wall:0xE56A52,field:0xFFEDC8,col:0xFBD9A8},{wall:0x22AE9E,field:0xFFE3A6,col:0xFFEBC4},{wall:0xDB5A92,field:0xFFEDD0,col:0xFFEBC4}];
  /* layer 0: the palace gate */
  const A=wall(0,{W:28,top:9,Rx:3.5,Ry:3.5,sp:.7,col:PAL[0].wall,colc:PAL[0].col},0);
  frame(A,6.9,12.6,-3.2,7.4,0,2.3,0,.15,PAL[0].field);frame(A,-12.6,-6.9,-3.2,7.4,0,2.3,0,.15,PAL[0].field);
  panelDecor(A,6.9,12.6,-3.2,7.4,0,.3,0x22AE9E);panelDecor(A,-12.6,-6.9,-3.2,7.4,0,.3,0x22AE9E);
  lotus(A,-5.1,5.9,.05,1.2,0,.5);lotus(A,5.1,5.9,.05,1.2,0,.55);lotus(A,0,6.9,.05,1.2,0,.6);
  rajRoof(A);
  const mB=stone(PAL[0].wall,0);
  for(let x=-13,i=0;x<=13;x+=1.7,i++){const m=new T.Mesh(new T.ConeGeometry(.55,1,4),i%2?mB:cream0);m.rotation.y=Math.PI/4;m.position.set(x,9.5,-.5);A.add(m)}
  /* layer 1: the hall */
  const B=wall(-18,{W:34,top:11,Rx:2.9,Ry:3.2,sp:.8,col:PAL[1].wall,colc:PAL[1].col},1);
  frame(B,5.6,13,-3.2,9,0,lite?0:2.4,1,.15,PAL[1].field);frame(B,-13,-5.6,-3.2,9,0,lite?0:2.4,1,.15,PAL[1].field);
  frame(B,5.9,12.7,-2.9,8.7,0,0,1,.1);frame(B,-12.7,-5.9,-2.9,8.7,0,0,1,.1);
  panelDecor(B,5.6,13,-3.2,9,1,.3,0xE56A52);panelDecor(B,-13,-5.6,-3.2,9,1,.3,0xE56A52);
  lotus(B,-4.3,5.9,.05,1.1,1,.5);lotus(B,4.3,5.9,.05,1.1,1,.55);lotus(B,0,6.6,.05,1.1,1,.6);
  const lamps=[lantern(-4.6,8,-14.5),lantern(4.6,8,-14.5)];
  [-1,1].forEach(sx=>{const l=new T.PointLight(0xffd79a,1.4,26,2);l.position.set(sx*4.6,3,-14.5);scene.add(l)});
  /* layer 2: the carved wall, with the ornament at its heart */
  const C=wall(-40,{W:34,top:12,col:PAL[2].wall},2);
  frame(C,-11,-6.8,-3,8.6,0,lite?0:1.8,2,.15,PAL[2].field);frame(C,6.8,11,-3,8.6,0,lite?0:1.8,2,.15,PAL[2].field);
  frame(C,-5.4,5.4,-3.2,8.4,0,0,2,.1,PAL[2].field);
  panelDecor(C,6.8,11,-3,8.6,2,.3,0x22AE9E);panelDecor(C,-11,-6.8,-3,8.6,2,.3,0x22AE9E);
  SN=70;SM=10;
  const pS=new T.Plane(new T.Vector3(0,-1,0),0),pW=new T.Plane(new T.Vector3(0,1,0),0);
  const solid=matOf(0);solid.clippingPlanes=[pS];
  const wire=new T.MeshBasicMaterial({color:0x9a7424,wireframe:true,transparent:true,opacity:.5,clippingPlanes:[pW]});
  const RY=2.6,ros=new T.Group();
  const bS=fit(corner(0,solid),3.7),bW=fit(corner(0,wire),3.7);
  [[-1,1],[1,1],[-1,-1],[1,-1]].forEach(([sx,sy])=>[bS,bW].forEach(b=>{const c=b.clone();c.scale.set(-sx,-sy,1);c.position.set(sx*1.85,sy*1.85,0);ros.add(c)}));
  const med=new T.Group();
  for(let i=0;i<14;i++){const l=leaf(1.15,.2,solid),h=new T.Group();l.rotation.x=-.2;h.add(l);h.rotation.z=i/14*Math.PI*2;med.add(h)}
  for(let i=0;i<10;i++){const l=leaf(.7,.15,solid),h=new T.Group();l.rotation.x=-.3;h.add(l);h.rotation.z=(i+.5)/10*Math.PI*2;h.position.z=.1;med.add(h)}
  const boss=new T.Mesh(new T.SphereGeometry(.34,28,18),solid);boss.scale.z=.7;boss.position.z=.2;med.add(boss);
  const mring=new T.Mesh(new T.TorusGeometry(1.4,.05,10,64),solid);mring.position.z=.05;med.add(mring);
  ros.add(med);ros.position.set(0,RY,.3);C.add(ros);
  const glow=new T.PointLight(0xffd9a0,1.3,22,2);glow.position.set(0,RY+1,-35);scene.add(glow);

  const N=lite?260:520,dp=new Float32Array(N*3);for(let i=0;i<N;i++){dp[i*3]=(Math.random()-.5)*22;dp[i*3+1]=FLOOR+Math.random()*13;dp[i*3+2]=36-Math.random()*80}
  const dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));
  const dust=new T.Points(dg,new T.PointsMaterial({color:0xd9ae56,size:.07,transparent:true,opacity:.75,depthWrite:false}));scene.add(dust);
  scene.add(new T.HemisphereLight(0xfff4e0,0xb59468,.32));const key=new T.DirectionalLight(0xffffff,.7);key.position.set(-6,10,14);scene.add(key);R.toneMappingExposure=.92;

  const size=()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w/h<.8?52:38;cam.updateProjectionMatrix()};
  size();addEventListener('resize',size);
  let mx=0,my=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
  const KF=[[0,34],[.2,9],[.4,-8],[.58,-25],[.8,-31.2],[1,-35.4]];
  const sm=t=>t*t*t*(t*(t*6-15)+10);
  const zAt=p=>{for(let i=1;i<KF.length;i++){if(p<=KF[i][0]){const a=KF[i-1],b=KF[i],t=(p-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*(t*.45+sm(t)*.55)}}return KF[KF.length-1][1]};
  const caps=$$('.cap'),copy=$('#heroCopy'),glowEl=$('#hGlow'),cue=$('#cue'),dl=$$('#depth li');
  let ps=0,stage=-1,t0=-1,tPrev=0;const wp=new T.Vector3();
  return t=>{
    const dt=Math.min(.1,Math.max(0,t-tPrev));tPrev=t;
    ps+=(heroP-ps)*.12;const p=ps;
    const z=zAt(p);
    if(t0<0&&document.documentElement.classList.contains('go'))t0=t;
    const tt=t0<0?0:t-t0,c01=v=>clamp(v,0,1);
    /* the palace arrives from mist, then colour washes in, then the mouldings appear */
    const fogK=calm?1:ease(c01(tt/1.8));scene.fog.near=5+35*fogK;scene.fog.far=24+146*fogK;
    const col=calm?[1,1,1]:[Math.max(ease(c01((tt-1.7)/2.6)),c01(p/.12)),c01((24-z)/18),c01((-2-z)/16)];
    const mou=calm?[1,1,1]:[Math.max(c01((tt-3.6)/3.4),c01((p-.05)/.12)),c01((14-z)/16),c01((-14-z)/14)];
    tints.forEach(a=>{const k=ease(col[a.L]);if(Math.abs(k-a.last)>.002){a.last=k;a.m.color.copy(NEUTRAL).lerp(a.to,k)}});
    const fk=ease(c01((col[0]-.25)/.75));tiles.material.opacity=fk;carpet.material.opacity=fk;
    ors.forEach(a=>{
      const k=c01((mou[a.L]-a.delay)/.3);
      if(a.kind==='tube'){const idx=a.o.geometry.index.count;a.o.geometry.setDrawRange(0,Math.floor(idx*ease(k)/3)*3);return}
      a.o.visible=k>0;if(k<=0)return;
      if(a.kind==='pop'){a.o.scale.copy(a.s).multiplyScalar(Math.max(back(k),.0001));a.o.rotation.z=(1-k)*(a.spin||0);if(!a.fired){a.fired=true;a.o.updateWorldMatrix(true,false);a.o.getWorldPosition(wp);burst(wp.x,wp.y,wp.z,9)}}
      else{const e=1-Math.pow(1-k,3);a.o.scale.copy(a.s);a.o.scale[a.axis]=Math.max(e,.0001)*a.s[a.axis]}
    });
    /* sparkles */
    for(let i=0;i<SP;i++){if(spLife[i]>0){spPos[i*3]+=spVel[i*3]*dt;spPos[i*3+1]+=spVel[i*3+1]*dt;spPos[i*3+2]+=spVel[i*3+2]*dt;spVel[i*3+1]-=2.2*dt;spLife[i]-=dt*.9;if(spLife[i]<=0)spPos[i*3+1]=-999}}
    spGeo.attributes.position.needsUpdate=true;
    cam.position.set((calm?0:mx*1.1)*(1-p*.4),3.1-1.9*Math.min(1,p*1.5)+(calm?0:-my*.5),z);
    cam.lookAt((calm?0:mx*.5),3.4-2.1*Math.min(1,p*1.5)+1.1*Math.max(0,1-p*6),z-14);
    const u=clamp((p-.8)/.17,0,1),yy=RY-4.2+u*8.4;pS.constant=yy;pW.constant=-yy;
    if(!calm){lamps.forEach((l,i)=>{l.rotation.z=Math.sin(t*1.1+i*2)*.05});dust.rotation.y=Math.sin(t*.1)*.05;glow.intensity=1.3+Math.sin(t*8)*.08+Math.sin(t*19)*.05}
    const hc=clamp(1-p/.1,0,1);copy.style.opacity=hc;copy.style.transform='translateY('+(-(1-hc)*70)+'px) scale('+(1+(1-hc)*.06)+')';glowEl.style.opacity=hc;cue.style.opacity=clamp(1-p/.05,0,1);
    copy.style.visibility=hc<=0?'hidden':'visible';
    caps.forEach(c=>{const a=+c.dataset.a,b=+c.dataset.b,f=.035,o=clamp(Math.min((p-a)/f,(b-p)/f),0,1);c.style.opacity=o;c.style.transform='translateY('+((1-o)*26)+'px)';c.classList.toggle('on',o>.5)});
    const st=p<.3?0:p<.52?1:p<.78?2:3;
    if(st!==stage){stage=st;dl.forEach((l,i)=>l.classList.toggle('on',i===st))}
    A.visible=z>-14;B.visible=z>-34&&z<24;
    R.render(scene,cam);
    hScan.textContent='DEPTH '+(34-z).toFixed(1)+' m';
    return R.info.render.triangles;
  };
}

/* ---- featured pieces: half-circle clock carousel ---- */
function showcase(){
  const sec=$('#showcase'),list=P.filter(p=>!p.hidden).slice(0,12),N=list.length;
  if(!N){sec.hidden=true;document.querySelectorAll('a[href="#showcase"]').forEach(a=>a.hidden=true);return}
  const dial=$('#dial'),box=$('#dialCards'),arc=$('#dialArc'),STEP=44;
  let resume=0,active=0,pos=0,paused=false,vis=false,timer=0,W=0,H=0,cw=200,ch=260,R=200,cx=0,cy=0;
  const cards=list.map((it,i)=>{
    const c=document.createElement('div');c.className='dcard';c.tabIndex=0;c.setAttribute('role','button');c.setAttribute('aria-label',it.n);
    const bg=bgOf(it);
    c.innerHTML='<div class="dimg"'+(bg?' style="background:'+bg+'"':'')+'>'+picture(it,0)+'</div><h4>'+esc(it.s0)+'</h4><span class="price">'+priceHtml(it)+'</span>';
    c.onclick=()=>{if(i===active)location.hash='product-'+it.id;else go(i)};
    c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();c.click()}};
    box.append(c);return c});
  function fill(){
    const it=list[active];
    $('#shCat').textContent=it.c||'Featured pieces';$('#shName').textContent=it.n;$('#shDesc').textContent=it.d||'';
    $('#shSpec').innerHTML=(it.spec||[]).slice(0,4).map(x=>'<li>'+esc(x)+'</li>').join('');
    $('#shPrice').innerHTML=priceHtml(it);$('#shView').href='#product-'+it.id;
    $('#shCount').textContent=String(active+1).padStart(2,'0')+' / '+String(N).padStart(2,'0');
    $('#shAdd').onclick=e=>addProduct(it,1,e.currentTarget);
    const cp=$('#showCopy');cp.classList.remove('swap');void cp.offsetWidth;cp.classList.add('swap');
  }
  function go(i){active=((i%N)+N)%N;fill();restart()}
  function layout(){
    W=dial.clientWidth;H=dial.clientHeight;if(!W||!H)return;
    cw=clamp(W*.3,140,230);ch=cw*1.28;
    R=Math.max(90,H/2-ch*.24);cx=W-R-cw/2-6;cy=H/2;
    arc.setAttribute('viewBox','0 0 '+W+' '+H);
    arc.innerHTML='<path d="M '+cx+' '+(cy-R)+' A '+R+' '+R+' 0 0 1 '+cx+' '+(cy+R)+'" fill="none" stroke="rgba(194,155,75,.55)" stroke-width="1.2" stroke-dasharray="2 7" stroke-linecap="round"/>'+
      '<circle cx="'+cx+'" cy="'+cy+'" r="5" fill="#C29B4B"/><line x1="'+cx+'" y1="'+cy+'" x2="'+(cx+R)+'" y2="'+cy+'" stroke="rgba(194,155,75,.4)" stroke-width="1"/>'+
      '<circle cx="'+(cx+R)+'" cy="'+cy+'" r="4" fill="#fff" stroke="#C29B4B" stroke-width="1.5"/>';
    cards.forEach(c=>{c.style.width=cw+'px'});
  }
  function draw(){
    if(!W)return;
    cards.forEach((c,i)=>{
      let d=i-pos;d=((d+N/2)%N+N)%N-N/2;          /* shortest signed distance on the ring */
      const th=-d*STEP,rad=th*Math.PI/180,ad=Math.abs(d);
      const x=cx+R*Math.cos(rad),y=cy+R*Math.sin(rad);
      const sc=clamp(1-ad*.36,.42,1),op=clamp(1.25-Math.max(0,ad-1.1)*.95,0,1);
      c.style.transform='translate('+(x-cw/2)+'px,'+(y-ch/2)+'px) scale('+sc+')';
      c.style.opacity=op;c.style.zIndex=String(100-Math.round(ad*10));
      c.style.pointerEvents=op<.15?'none':'';c.classList.toggle('on',ad<.5);
    });
  }
  function frame(){
    requestAnimationFrame(frame);
    let d=active-pos;d=((d+N/2)%N+N)%N-N/2;
    if(Math.abs(d)>.001){pos+=d*(calm?1:.085);if(Math.abs(active-pos)<.002)pos=active;draw()}
  }
  function restart(){clearInterval(timer);if(N<2)return;timer=setInterval(()=>{if(!paused&&vis&&!document.hidden)go(active+1)},calm?5000:3600)}
  $('#shNext').onclick=()=>go(active+1);$('#shPrev').onclick=()=>go(active-1);
  dial.addEventListener('pointerdown',()=>{paused=true;clearTimeout(resume);resume=setTimeout(()=>paused=false,6000)});
  new IntersectionObserver(es=>{vis=es[0].isIntersecting},{threshold:.1}).observe(sec);
  if(window.ResizeObserver)new ResizeObserver(()=>{layout();draw()}).observe(dial);
  addEventListener('resize',()=>{layout();draw()});
  layout();fill();draw();restart();frame();
}

/* ---- start ---- */
thumb=makeThumbs();
renderCategories();renderCards();renderTray();renderTrunk();placed.forEach((v,k)=>v&&paintSlot(k));if(page==='shop')renderShop();if(page==='product')renderProduct(location.hash.slice(9));
const hd=hero();showcase();
const views=[{el:$('#hero'),draw:hd,on:false,hero:true}];
views.forEach(v=>{new IntersectionObserver(es=>v.on=es[0].isIntersecting,{rootMargin:'120px'}).observe(v.el);v.draw(0)});
let frames=0,ft=performance.now();
const loop=ms=>{
  requestAnimationFrame(loop);if(document.hidden)return;
  let tris=0;views.forEach(v=>{if(v.on){const r=v.draw(ms/1000);if(v.hero&&r)tris=r}});
  frames++;if(ms-ft>600){hFps.textContent=Math.round(frames*1000/(ms-ft));frames=0;ft=ms;if(tris)hTris.textContent=tris.toLocaleString('en-US')}
};
requestAnimationFrame(loop);
onScroll();
}
})();
