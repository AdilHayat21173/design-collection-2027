'use strict';
/* Sample names, descriptions and prices: edit here. Order is row by row, left to right. */
const PRODUCTS = [
 ['Court Icon','High-top heritage, bold in red.',180],
 ['Sage Court','Soft sage with deep forest layers.',115],
 ['Navy Drift','Retro running comfort in rich navy.',150],
 ['Night Samba','Black leather on a warm gum sole.',100],
 ['Burgundy Classic','Everyday ease in deep burgundy.',90],
 ['Desert Air','Warm sand tones, light on foot.',140],
 ['Panda Low','Black and white that suits everything.',115],
 ['Pine Low','Crisp white framed in pine green.',115],
 ['Crimson Low','A bright red statement, low cut.',115],
 ['Solar Runner','Grey suede with a flash of yellow.',150],
 ['Mono Air','Clean white lines, sharp black accent.',130],
 ['Spezial Noir','Black suede with timeless stripes.',110],
 ['Pure Force','All white, all day.',115],
 ['Silver Kayano','Late-2000s running style in silver.',165],
 ['Flight Four','Court attitude with structured support.',210],
 ['Cream Boost','Soft knit in a calm cream.',230],
 ['Shadow Boost','Stealth black with a springy step.',180],
 ['Cloud Boost','Airy grey knit, cushioned ride.',180],
 ['Chrome Vomero','Metallic layers over plush cushioning.',160],
 ['Shell Toe','The classic with three black stripes.',100],
 ['Sage Campus','Muted suede with a green heel.',110],
 ['Ivory Samba','White leather, warm gum finish.',100],
 ['Silver Pulse','Breathable mesh with a metallic edge.',110],
 ['Cloud Star','Bright white with black detail.',100],
 ['Caramel Air','Tan layers with visible cushioning.',150],
 ['Black Gazelle','A dark classic on a white sole.',100],
 ['Gum Samba','Low profile with a caramel sole.',100],
 ['Sail Swoosh','Off-white with a bold black mark.',150],
 ['Night Runner','Sleek black knit for long days.',180],
 ['Star Classic','The shell-toe icon, kept simple.',100]
];
/* Shelf positions in a 1344x756 grid laid over the wall image. */
const COLS = [158,363,568,776,981,1184], BRASS = [174,372,571,772,971,1169], ROWS = [203,305,408,507,607];
/* Close-up photos: size, the shelf's top centre within them, and their pixels per grid unit. */
const PHOTO = {w:1248, h:831, x:427, y:575, perUnit:3.08};
const ZOOM = 1500, ARRIVE = .62;   // total time, and the share of it spent zooming before the photo appears

const $ = id => document.getElementById(id);
const stage=$('stage'), world=$('world'), closeup=$('closeup'), shot=$('shot'), panel=$('panel'), count=$('count');
const prev=document.querySelector('.prev'), next=document.querySelector('.next');
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const pct = (n,t) => (n/t*100)+'%';
const place = (el,x,y,w,h) => Object.assign(el.style,{left:pct(x,1344),top:pct(y,756),width:pct(w,1344),height:pct(h,756)});

let scale=1;              // screen pixels per grid unit
let zoomed=null, opener=null, running=[], panX=0;   // panX: sideways position while zoomed

const warm = item => { if(!item.preload){ item.preload=new Image(); item.preload.src=item.src; } };

const items = PRODUCTS.map(([name,desc,price],i) => {
  const r=Math.floor(i/6), c=i%6, x=COLS[c], y=ROWS[r];
  // The files for the fifth row are named S6-x.
  const item={name,desc,price,x,y,src:`images/shoes/S${r===4?6:r+1}-${c+1}.jpeg`};
  item.light=document.createElement('span'); item.light.className='light';
  place(item.light,BRASS[c]-80,y-6,160,66);
  const spot=item.spot=document.createElement('button');
  spot.type='button'; spot.className='spot'; spot.setAttribute('aria-label',name);
  place(spot,x-90,y-72,180,96);
  spot.addEventListener('pointerenter',e=>{ warm(item); if(e.pointerType==='mouse'&&!zoomed) light(item); });
  spot.addEventListener('pointerleave',()=>{ if(!zoomed) light(null); });
  spot.addEventListener('focus',()=>{ warm(item); if(!zoomed&&spot.matches(':focus-visible')) light(item); });
  spot.addEventListener('blur',()=>{ if(!zoomed) light(null); });
  spot.addEventListener('click',()=>zoomIn(item));
  world.append(item.light,spot);
  return item;
});
function light(item){ items.forEach(o=>o.light.classList.toggle('on',o===item)); }

/* The wall always covers the whole screen. */
function layout(){
  const vw=innerWidth, vh=innerHeight;
  const middle = stage.scrollWidth>stage.clientWidth ? (stage.scrollLeft+stage.clientWidth/2)/stage.scrollWidth : .5;
  const w=Math.max(vw, vh*16/9), h=w*9/16;
  scale=w/1344;
  // when height is cropped, keep the top row clear of the navigation and the bottom row on screen
  // then sit the wall a little lower, to give the navigation room
  const base=Math.max(vh-h, Math.min(0, vh-.815*h, Math.max((vh-h)/2, 70-.195*h)));
  const top=Math.min(base+Math.min(48,Math.max(24,vh*.045)), Math.max(base, vh-.815*h));
  Object.assign(world.style,{width:w+'px',height:h+'px',top:top+'px'});
  world.style.setProperty('--u',scale+'px');
  if(!zoomed){ stage.scrollLeft=middle*w-vw/2; arrows(); }
  else frames(zoomed,false);
}
function arrows(){
  const max=stage.scrollWidth-stage.clientWidth;
  prev.hidden=next.hidden = !!zoomed || max < stage.clientWidth*.12;
  prev.disabled=stage.scrollLeft<2; next.disabled=stage.scrollLeft>max-2;
}

/* First the wall zooms in on the chosen shelf; then its close-up photo dissolves in, exactly in place. */
function frames(item,animate,back=false){
  const vw=innerWidth, vh=innerHeight, upright=vh>vw;
  const q={x:item.x*scale-panX, y:item.y*scale+parseFloat(world.style.top)};
  let p, left, top;
  if(upright){
    p=Math.min(vw/500, vh/840);
    left=vw/2-450*p; top=vh*.46-PHOTO.y*p;
  }else{
    // the photo fills the screen; its empty wall on the right holds the text
    p=Math.max(vw/PHOTO.w, vh/PHOTO.h);
    left=0; top=Math.min(0, Math.max(vh-PHOTO.h*p, vh/2-540*p));
    panel.style.setProperty('--from', Math.min(720*p, vw-Math.max(280,vw*.34))+'px');
  }
  const t={x:left+PHOTO.x*p, y:top+PHOTO.y*p};
  const p0=scale/PHOTO.perUnit, z=p/p0;
  // the movement is measured from the world's own top-left corner
  const ox=-panX, oy=parseFloat(world.style.top);
  const worldTo=`translate(${t.x-ox-item.x*scale*z}px,${t.y-oy-item.y*scale*z}px) scale(${z})`;
  const shotAt=(a,s)=>`translate(${a.x-PHOTO.x*s}px,${a.y-PHOTO.y*s}px) scale(${s})`;
  const worldFrom='translate(0px,0px) scale(1)', shotFrom=shotAt(q,p0), shotTo=shotAt(t,p);
  const clear='rgba(190,183,173,0)', solid='rgba(190,183,173,1)';
  const settle = () => {
    world.style.transform = back?'':worldTo;
    shot.style.transform = back?shotFrom:shotTo;
    shot.style.opacity = back?0:1;
    closeup.style.backgroundColor = back?clear:solid;
  };

  running.forEach(a=>a.cancel()); running=[];
  if(!animate || still()){ settle(); return Promise.resolve(); }
  const ease='cubic-bezier(.65,0,.2,1)';
  const opt={duration:back?1000:ZOOM, fill:'forwards'};
  // going in: move, then reveal. Going back: hide, then move.
  const move=(from,to)=> back
    ? [{transform:to},{transform:to,offset:.25,easing:ease},{transform:from}]
    : [{transform:from,easing:ease},{transform:to,offset:ARRIVE},{transform:to}];
  const reveal=(prop,off,on)=> back
    ? [{[prop]:on},{[prop]:off,offset:.3},{[prop]:off}]
    : [{[prop]:off},{[prop]:off,offset:ARRIVE-.06},{[prop]:on}];
  running=[
    world.animate(move(worldFrom,worldTo),opt),
    shot.animate(move(shotFrom,shotTo),opt),
    shot.animate(reveal('opacity',0,1),opt),
    closeup.animate(reveal('backgroundColor',clear,solid),opt)
  ];
  return running[0].finished.then(()=>{ settle(); running.forEach(x=>x.cancel()); running=[]; }).catch(()=>{});
}

function show(view,label){
  panel.dataset.show=view; panel.setAttribute('aria-labelledby',label);
  panel.classList.toggle('on-photo',!!zoomed);
  panel.classList.toggle('after-zoom',view==='shoe' && !still());
  panel.classList.add('open');
  $('back').focus({preventScroll:true});
}

async function zoomIn(item){
  if(zoomed) return;
  zoomed=item; opener=item.spot; light(item); warm(item);
  stage.inert=true; arrows();
  shot.src=item.src; shot.alt=item.name;
  try{ await shot.decode(); }catch{}
  if(zoomed!==item) return;
  $('name').textContent=item.name; $('desc').textContent=item.desc; $('price').textContent='$'+item.price;
  $('add').textContent='Add to cart';
  // keep the sideways position while the wall leaves its scroll box
  panX=stage.scrollLeft; stage.classList.add('zoomed'); world.style.left=-panX+'px';
  closeup.style.visibility='visible'; closeup.setAttribute('aria-hidden','false');
  frames(item,true);
  show('shoe','name');
}

async function close(){
  panel.classList.remove('open','after-zoom');
  const item=zoomed;
  if(item){
    await frames(item,true,true);
    if(zoomed!==item) return;
    zoomed=null; light(null);
    stage.classList.remove('zoomed'); world.style.left=''; stage.scrollLeft=panX;
    closeup.style.visibility='hidden'; closeup.setAttribute('aria-hidden','true');
    stage.inert=false; arrows();
  }
  opener?.focus({preventScroll:true});
}

/* Cart (kept in this browser only; there is no checkout) */
let cart=[];
try{ cart=JSON.parse(localStorage.getItem('cart')||'[]').filter(i=>PRODUCTS[i]); }catch{}
function renderCart(){
  count.textContent=cart.length; count.hidden=!cart.length;
  $('lines').replaceChildren(...cart.map((id,n)=>{
    const li=document.createElement('li'), label=document.createElement('span'), cost=document.createElement('b'), rm=document.createElement('button');
    label.textContent=PRODUCTS[id][0]; cost.textContent='$'+PRODUCTS[id][2];
    rm.type='button'; rm.textContent='Remove'; rm.setAttribute('aria-label','Remove '+PRODUCTS[id][0]);
    rm.onclick=()=>{ cart.splice(n,1); renderCart(); $('back').focus(); };
    li.append(label,cost,rm); return li;
  }));
  $('total').textContent = cart.length ? 'Total $'+cart.reduce((s,id)=>s+PRODUCTS[id][2],0) : 'Your cart is empty.';
  try{ localStorage.setItem('cart',JSON.stringify(cart)); }catch{}
}
$('add').addEventListener('click',()=>{ cart.push(items.indexOf(zoomed)); renderCart(); $('add').textContent='Added ✓ Add another'; });
$('cartBtn').addEventListener('click',()=>{ if(!zoomed) opener=$('cartBtn'); show('cart','cartTitle'); });
$('aboutBtn').addEventListener('click',()=>{ if(!zoomed) opener=$('aboutBtn'); show('about','aboutTitle'); });
$('back').addEventListener('click',close);
$('home').addEventListener('click',close);
closeup.addEventListener('click',close);
stage.addEventListener('click',e=>{ if(!zoomed&&!e.target.closest('.spot')) panel.classList.remove('open'); });
addEventListener('keydown',e=>{ if(e.key==='Escape') close(); });

/* Sideways movement on narrower screens: swipe, mouse wheel or the arrows */
const slide = d => stage.scrollBy({left:d*stage.clientWidth*.6,behavior:still()?'auto':'smooth'});
prev.addEventListener('click',()=>slide(-1));
next.addEventListener('click',()=>slide(1));
stage.addEventListener('wheel',e=>{ if(!zoomed&&Math.abs(e.deltaY)>Math.abs(e.deltaX)) stage.scrollLeft+=e.deltaY; },{passive:true});
stage.addEventListener('scroll',()=>{ if(!zoomed) arrows(); },{passive:true});

addEventListener('resize',layout);
layout(); renderCart();
