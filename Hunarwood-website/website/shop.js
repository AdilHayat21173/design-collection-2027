{
/* ---------- SETTINGS: put your WhatsApp number here, digits only with country code.
   Example for 0300-1234567: '923001234567'. While empty, the button copies the message instead. */
const WHATSAPP = '';

const {CATS,P}=self.HW;
const $=i=>document.getElementById(i), src=i=>`img/${i}.webp`, calm=matchMedia('(prefers-reduced-motion:reduce)');
const url=p=>self.HW_SINGLE?"#"+p:(p==="home"?"index":p)+".html";
let cat=-1, list={};
try{list=JSON.parse(localStorage.getItem('hunarwood-list'))||{}}catch{}
for(const k in list)if(!P.some(p=>p.id===k))delete list[k];

const shown=()=>P.filter(p=>cat<0||p.c===cat);
function grid(){
  if(!$('grid'))return;
  const home=document.body.dataset.page==='home', s=shown(), cut=home&&cat<0, v=cut?s.slice(0,14):s;
  // Large tiles sit left, then right, in the "all" view
  $('grid').innerHTML=v.map((p,i)=>`<a href="${url('piece-'+p.id)}" class="item${cat<0&&(i===0||i===7||i===14||i===25)?' big':''}"><span class="pic"><img src="${src(p.id)}" alt="" loading="${i<4?'eager':'lazy'}" decoding="async"></span><span><b>${p.n}</b><small>${CATS[p.c]}</small></span></a>`).join('');
  $('more').parentElement.style.display=cut?'':'none';
  for(const x of $('chips').children)x.setAttribute('aria-pressed',+x.dataset.c===cat);
}
if($('chips')){
  $('chips').innerHTML=['All pieces',...CATS].map((c,i)=>`<button type="button" data-c="${i-1}">${c}</button>`).join('');
  $('chips').onclick=e=>{const b=e.target.closest('button');if(b){cat=+b.dataset.c;grid()}};
$('grid').addEventListener('pointermove',e=>{const b=e.pointerType==='mouse'&&!calm.matches&&e.target.closest('.item');if(!b)return;const r=b.getBoundingClientRect(),k=b.classList.contains('big')?4:8;b.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*k+'deg');b.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*k+'deg')});
$('grid').addEventListener('pointerout',e=>{const b=e.target.closest('.item');if(b&&!b.contains(e.relatedTarget)){b.style.removeProperty('--rx');b.style.removeProperty('--ry')}});

}
// Links marked data-cat open the collection already filtered
document.addEventListener('click',e=>{
  const l=e.target.closest('[data-cat]'),a=e.target.closest('[data-add]'),t=e.target.closest('[data-photo]');
  if(l)try{sessionStorage.setItem('hunarwood-cat',l.dataset.cat)}catch{}
  if(a){add(a.dataset.add);labels()}
  if(t){t.closest('.piece').querySelector('.big-photo').src=src(t.dataset.photo);for(const x of t.parentElement.children)x.setAttribute('aria-pressed',x===t)}
});
const labels=()=>{for(const a of document.querySelectorAll('[data-add]'))a.textContent=list[a.dataset.add]?`In your list (${list[a.dataset.add]})`:'Add to your list'};
self.hunarPage=()=>{cat=-1;try{const c=sessionStorage.getItem('hunarwood-cat');if(c!==null&&document.body.dataset.page==='collection'){cat=+c}sessionStorage.removeItem('hunarwood-cat')}catch{}grid();labels()};

function add(id,n=1){list[id]=Math.min(99,(list[id]||0)+n);if(list[id]<1)delete list[id];save()}
function save(){try{localStorage.setItem('hunarwood-list',JSON.stringify(list))}catch{}lines()}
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
const bar=document.querySelector('header.top'),fit=()=>document.documentElement.style.setProperty('--top',bar.offsetHeight+'px');
new ResizeObserver(fit).observe(bar);fit();
self.hunarPage();lines();
}
