{
/* ---------- SETTINGS: put your WhatsApp number here, digits only with country code.
   Example for 0300-1234567: '923001234567'. While empty, the button copies the message instead. */
const WHATSAPP = '';

const {CATS,SUBS,P}=self.HW;
const $=i=>document.getElementById(i), src=i=>`img/${i}.webp`;
const url=p=>self.HW_SINGLE?"#"+p:(p==="home"?"index":p)+".html";
const DECO='decoration-pieces', isSub=k=>SUBS.some(s=>s[0]===k), label=k=>(CATS.concat(SUBS).find(c=>c[0]===k)||[])[1];
const inCat=(p,k)=>k==='collection'||(k==='new-arrivals'?p.fresh:k==='saved'?saved.includes(p.id):p.c===k||(k===DECO&&isSub(p.c)));
let cat='collection', list={}, saved=[];
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}}, keep=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
list=read('hunarwood-list',{});saved=read('hunarwood-saved',[]).filter(i=>P.some(p=>p.id===i));
for(const k in list)if(!P.some(p=>p.id===k))delete list[k];

/* ---------- Product card ---------- */
const svg=d=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const HEART=svg('<path d="M12 20.5S3.5 15.6 3.5 9.4A4.7 4.7 0 0 1 12 6.7a4.7 4.7 0 0 1 8.5 2.7c0 6.2-8.5 11.1-8.5 11.1z"/>'), EYE=svg('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'), BAG=svg('<path d="M5 8h14l1 12.5H4z"/><path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5"/>'), CROSS=svg('<path d="m6 6 12 12M18 6 6 18"/>');
const price=p=>p.price?'Rs. '+p.price.toLocaleString('en-US'):'Ask for price';
const card=(p,i=9)=>`<article class="card"><a class="pic" href="${url('piece-'+p.id)}" tabindex="-1" aria-hidden="true"><img src="${src(p.id)}" alt="" loading="${i<4?'eager':'lazy'}" decoding="async"></a>
<button class="round heart" type="button" data-save="${p.id}" title="Save" aria-label="Save ${p.n}"></button>
<div class="acts"><button class="round" type="button" data-quick="${p.id}" title="Quick view" aria-label="Quick view of ${p.n}">${EYE}</button><button class="round" type="button" data-put="${p.id}" title="Add to your list" aria-label="Add ${p.n} to your list">${BAG}</button></div>
<a class="name" href="${url('piece-'+p.id)}">${p.n}</a><small>${label(p.c)}</small>
<div class="buy"><span class="price">${price(p)}</span><button type="button" data-buy="${p.id}" aria-label="Buy now: ${p.n}">BUY NOW</button></div></article>`;

const isHome=()=>document.body.dataset.page==='home';
function grid(){
  if(!$('grid'))return;
  const home=isHome(), all=P.filter(p=>inCat(p,cat));
  // The home page starts with the newest pieces, then one from each group in turn
  let v=all;
  if(home&&cat==='collection'){const old=P.filter(p=>!p.fresh),by=[...new Set(old.map(p=>p.c))].map(c=>old.filter(p=>p.c===c));v=P.filter(p=>p.fresh);for(let i=0;v.length<12;i++)for(const g of by)if(g[i]&&v.length<12)v.push(g[i])}
  $('grid').innerHTML=v.map(card).join('')||(cat==='saved'?'<div class="none"><h3>Nothing saved yet</h3><p>Press the heart on any piece and it will wait for you here.</p></div>':`<div class="none"><h3>Ask us about ${label(cat).toLowerCase()}</h3><p>There are no photos in this category yet. Tell us the size and finish you want and we will reply with a price.</p><a class="btn" href="${url('order')}">Send an enquiry</a></div>`);
  $('more').parentElement.style.display=home&&cat==='collection'?'':'none';
  for(const x of $('chips').children)if(x.dataset.c)x.setAttribute('aria-pressed',x.dataset.c===cat);
  marks();
}
function chips(){
  if(!$('chips'))return;
  if(isHome()){$('chips').innerHTML=[['collection','All pieces'],...CATS].map(([k,n])=>`<button type="button" data-c="${k}">${n}</button>`).join('');return}
  const deco=cat===DECO||isSub(cat);
  $('chips').innerHTML=(deco?[[DECO,'All decoration'],...SUBS]:[['collection','All pieces'],...CATS]).map(([k,n])=>`<a href="${url(k)}"${k===cat?' aria-current="page"':''}>${n}</a>`).join('');
  const on=$('chips').querySelector('[aria-current]');if(on)$('chips').scrollLeft=on.offsetLeft-20;
}
if($('chips'))$('chips').onclick=e=>{const b=e.target.closest('button');if(b){cat=b.dataset.c;grid()}};
for(const g of document.querySelectorAll('[data-rel]'))g.innerHTML=g.dataset.rel.split(' ').map(i=>card(P.find(p=>p.id===i))).join('');

/* ---------- Quick view ---------- */
const quick=document.createElement('dialog');quick.id='quick';quick.setAttribute('aria-labelledby','quickh');document.body.append(quick);
quick.onclick=e=>{if(e.target===quick||e.target.closest('[data-close],a'))quick.close()};
function look(id){const p=P.find(p=>p.id===id);
  quick.innerHTML=`<div class="q"><img src="${src(id)}" alt="${p.n}"><div class="t"><h2 id="quickh">${p.n}</h2><p>${p.d}</p><b>${price(p)}</b><div><button class="btn" type="button" data-add="${id}"></button><a class="btn ghost" href="${url('piece-'+id)}">See full page</a></div></div></div><button class="round" type="button" data-close aria-label="Close">${CROSS}</button>`;
  marks();quick.showModal()}

document.addEventListener('click',e=>{
  const a=e.target.closest('[data-add],[data-put]'),t=e.target.closest('[data-photo]'),h=e.target.closest('[data-save]'),q=e.target.closest('[data-quick]'),b=e.target.closest('[data-buy]');
  if(a)add(a.dataset.add||a.dataset.put);
  if(h){const i=h.dataset.save;saved=saved.includes(i)?saved.filter(x=>x!==i):[...saved,i];keep('hunarwood-saved',saved);cat==='saved'?grid():marks()}
  if(q)look(q.dataset.quick);
  if(b){if(!list[b.dataset.buy])add(b.dataset.buy);location.href=url('order')}
  if(t){t.closest('.piece').querySelector('.big-photo').src=src(t.dataset.photo);for(const x of t.parentElement.children)x.setAttribute('aria-pressed',x===t)}
});
// Keeps every heart, bag and button in step with what is saved and listed
function marks(){
  for(const x of document.querySelectorAll('[data-save]')){if(!x.firstChild)x.innerHTML=HEART;x.setAttribute('aria-pressed',saved.includes(x.dataset.save))}
  for(const x of document.querySelectorAll('[data-put]'))x.classList.toggle('in-list',!!list[x.dataset.put]);
  for(const a of document.querySelectorAll('[data-add]'))a.textContent=list[a.dataset.add]?`In your list (${list[a.dataset.add]})`:'Add to your list';
  $('savedcount').textContent=saved.length||'';
}
self.hunarPage=()=>{const k=document.body.dataset.page;cat=k==='home'||!$('grid')||(!label(k)&&!['new-arrivals','saved'].includes(k))?'collection':k;
  if($('collh')&&self.HW_SINGLE){$('collh').textContent=isHome()?'Shop by category':cat==='collection'?'All pieces':cat==='new-arrivals'?'New arrivals':cat==='saved'?'Saved pieces':label(cat);$('colld').hidden=!isHome()}
  document.querySelector('.top .has')?.classList.toggle('on',isSub(k));menu(false);chips();grid();marks()};
const menu=o=>{document.querySelector('header.top').classList.toggle('open',o);$('menubtn').setAttribute('aria-expanded',o)};
$('menubtn').onclick=()=>menu($('menubtn').getAttribute('aria-expanded')!=='true');
addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});

function add(id,n=1){list[id]=Math.min(99,(list[id]||0)+n);if(list[id]<1)delete list[id];save()}
function save(){keep('hunarwood-list',list);lines();marks()}
function lines(){
  const k=Object.keys(list);$('count').textContent=k.reduce((a,i)=>a+list[i],0);
  if(!$('form'))return;
  $('lines').innerHTML=k.length?k.map(i=>{const p=P.find(p=>p.id===i);return `<li><img src="${src(i)}" alt=""><span>${p.n}</span><span class="qty"><button type="button" data-id="${i}" data-n="-1" aria-label="One fewer ${p.n}">−</button><span>${+list[i]}</span><button type="button" data-id="${i}" data-n="1" aria-label="One more ${p.n}">+</button></span></li>`}).join(''):'<li style="display:block">Your list is empty. Open any piece in the collection and add it here, or just write us a note below.</li>';
}
$('contact').textContent=WHATSAPP?`WhatsApp +${WHATSAPP}`:'';
if($('form')){
$('lines').onclick=e=>{const b=e.target.closest('button');if(b){const{id,n}=b.dataset;add(id,+n);$('lines').querySelector(`[data-id="${id}"][data-n="${n}"]`)?.focus()}};
$('send').textContent=WHATSAPP?'Send on WhatsApp':'Copy order message';
$('form').onsubmit=async e=>{
  e.preventDefault();
  const k=Object.keys(list),note=$('note').value.trim();
  if(!k.length&&!note){$('status').textContent='Add a piece or write a note first.';return}
  const m=['Assalam o Alaikum Hunarwood,',k.length?'I would like a price for:':'',...k.map(i=>`- ${list[i]} x ${P.find(p=>p.id===i).n}`),note&&`Notes: ${note}`,$('name').value.trim()&&`Name: ${$('name').value.trim()}`,$('city').value.trim()&&`City: ${$('city').value.trim()}`].filter(Boolean).join('\n');
  if(WHATSAPP){const a=document.createElement('a');a.href=`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(m)}`;a.target='_blank';a.rel='noopener';a.click();$('status').textContent='Opening WhatsApp with your message.';return}
  try{await navigator.clipboard.writeText(m);$('status').textContent='Message copied. Paste it into your chat with us.'}
  catch{$('note').value=m;$('note').select();$('status').textContent='Copy the message from the notes box.'}
};
}
self.hunar={add};
const bar=document.querySelector('header.top'),fit=()=>bar.classList.contains('open')||document.documentElement.style.setProperty('--top',bar.offsetHeight+'px');
new ResizeObserver(fit).observe(bar);fit();
self.hunarPage();lines();
}
