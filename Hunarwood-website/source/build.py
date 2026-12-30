# Builds every page from src/. Static pages go to dist/, the one-file preview to preview/.
# To rebuild: copy img, tex, fonts and vendor from website/ into site/, then run: python3 build.py
import re,json,os,shutil,subprocess
from html import escape
o=open('src/orig.html').read()
def cut(a,b):i=o.index(a);return o[i:o.index(b,i)]
head=cut('<!DOCTYPE','<style>\n.top{');top=cut('<style>\n.top{','<style>\n.hero{')
hero=cut('<style>\n.hero{','<style>\n.coll{').replace('<main>\n','');coll=cut('<style>\n.coll{','<style>\n.turn{')
turn=cut('<style>\n.turn{','<style>\n.craft{');craft=cut('<style>\n.craft{','<style>\n.order{')
order=cut('<style>\n.order{','</main>');foot=cut('<style>\nfooter{','<style>\ndialog{')
hot=re.search(r'<script type="module">const h=self.*?</script>',o).group(0)
D=json.loads(subprocess.check_output(['node','-e','global.self=global;require("./site/products.js");console.log(JSON.stringify(HW))']));P,C=D['P'],D['CATS']
nav=[('collection','Collection'),('craft','The craft'),('about','About'),('order','How to order')]
links=''.join(f'<a href="{a}.html">{b}</a>' for a,b in nav)
top=re.sub(r'(<nav aria-label="Main">).*?</nav>',rf'\1{links}</nav>',top).replace('href="#home" aria-label="Hunarwood, back to top"','href="index.html" aria-label="Hunarwood home"')
top=re.sub(r'<button class="listbtn".*?</button>','<a class="listbtn" href="order.html">Your list (<span id="count">0</span>)</a>',top)
top=top.replace('.listbtn{min-height:44px;','.top nav a[aria-current]{text-decoration:underline;text-underline-offset:6px;text-decoration-thickness:2px}\n.listbtn{display:inline-flex;align-items:center;text-decoration:none;min-height:44px;')
top=top.replace('@media(max-width:820px){.top nav{display:none}.listbtn{margin-left:auto}}','@media(max-width:820px){.top .wrap{flex-wrap:wrap;height:auto;gap:0 12px;padding-block:8px 0}.top nav{order:3;width:100%;margin:0;gap:0;justify-content:space-between}.top nav a{font-size:15px;padding:9px 0}.listbtn{margin-left:auto}}')
foot=re.sub(r'(<nav aria-label="Footer">).*?</nav>',rf'\1{links}</nav>',foot)
head=head.replace('</style>\n</head>','main{padding-top:var(--top)}:root{--top:64px}@media(max-width:820px){:root{--top:102px}}\n[hidden]{display:none!important}\n</style>\n<link rel="stylesheet" href="stacking-cards.css">\n</head>').replace('html{scroll-padding-top:72px;','html{scroll-padding-top:var(--top);')
hero=hero.replace('margin-top:64px;','').replace('top:64px','top:var(--top)').replace('- 64px','- var(--top)').replace('id="home"','id="hero"').replace('href="#collection"','href="#s-coll"').replace('.say{top:22px','.say{top:18px')
coll=coll.replace('id="collection"','id="s-coll"').replace('.item{display:flex;','.item{color:inherit;text-decoration:none;display:flex;').replace('<button class="btn" id="more" type="button"></button>',f'<a class="btn" id="more" href="collection.html">Show all {len(P)} pieces</a>')
turn=turn.replace('id="turn"','id="s-turn"');craft=craft.replace('id="craft"','id="s-craft"');order=order.replace('id="order"','id="s-order"').replace('.order{background','.order{min-height:calc(100vh - var(--top) - 80px);background')
stack='<section class="stack" id="stack"></section>\n'
cats=''.join(f'<a href="collection.html" data-cat="{i}"><img src="img/{next(p for p in P if p["c"]==i)["id"]}.webp" alt="" loading="lazy"><b>{escape(c)}</b><span>{sum(p["c"]==i for p in P)} pieces</span></a>' for i,c in enumerate(C))
about=f'''<style>
.ab{{background:var(--ivory)}}.ab .wrap{{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.85fr);gap:clamp(28px,6vw,96px);align-items:center;padding-block:clamp(48px,7vw,96px)}}
.ab .t{{display:grid;gap:22px}}.ab h1{{font-size:clamp(42px,6vw,84px)}}.ab p{{font-size:19px;max-width:44ch}}.ab img{{width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:3px}}
.kinds{{padding-block:clamp(64px,8vw,112px)}}.kinds h2{{margin-bottom:32px}}
.kinds a{{display:grid;grid-template-columns:92px minmax(0,1fr) auto;gap:clamp(14px,3vw,36px);align-items:center;padding:12px 0;border-top:1px solid var(--line);color:inherit;text-decoration:none}}.kinds a:last-child{{border-bottom:1px solid var(--line)}}
.kinds img{{width:92px;height:76px;object-fit:cover;border-radius:3px}}.kinds b{{font:600 clamp(22px,3vw,36px)/1.1 var(--display)}}.kinds a:hover b{{color:var(--gold)}}.kinds span{{color:var(--walnut-soft)}}
@media(max-width:820px){{.ab .wrap{{grid-template-columns:1fr}}.kinds a{{grid-template-columns:64px minmax(0,1fr) auto}}.kinds img{{width:64px;height:60px}}}}
</style>
<section class="ab" id="s-about"><div class="wrap"><div class="t"><h1>Named after skill</h1><p>In our language, hunar means skill. Hunarwood is a handicraft shop in Qambar, Swat, in the north of Pakistan.</p><p>We sell wood that has been carved, painted or left with its natural edge: large pieces such as cabinets and floor lamps, and small ones such as tissue boxes and coasters.</p><p>Tell us what you need and we will reply with sizes, finishes and a price.</p><div><a class="btn" href="order.html">Send an enquiry</a></div></div><img src="img/painted-serving-tray.webp" alt="Black wooden tray painted with leaves and vines"></div></section>
<section class="kinds"><div class="wrap"><h2>What you will find here</h2>{cats}</div></section>
'''
pcss='''<style>
.piece .wrap{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:clamp(24px,5vw,80px);padding-block:clamp(20px,3vw,40px) clamp(56px,7vw,96px)}
.piece .big-photo{width:100%;max-height:calc(100vh - var(--top) - 60px);object-fit:cover;border-radius:3px;background:var(--ivory-deep)}
.piece .tx{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:20px}.piece h1{font-size:clamp(38px,5vw,66px)}.piece .tx p{font-size:19px;max-width:42ch}
.piece .tx>a:first-child{color:var(--gold);padding:8px 0}.piece .btns{display:flex;flex-wrap:wrap;gap:10px}
.thumbs{display:flex;gap:8px}.thumbs button{padding:0;border:2px solid transparent;border-radius:3px;background:none}.thumbs button[aria-pressed=true]{border-color:var(--walnut)}.thumbs img{width:64px;height:76px;object-fit:cover}
.also{padding-bottom:clamp(64px,8vw,112px)}.also h2{font-size:clamp(28px,3.4vw,42px);margin-bottom:24px}.also .g{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}
.also a{color:inherit;text-decoration:none;font:600 20px/1.2 var(--display)}.also img{width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:3px;margin-bottom:10px}.also a:hover{text-decoration:underline;text-underline-offset:4px}
@media(max-width:820px){.piece .wrap{grid-template-columns:1fr}.piece .big-photo{max-height:62vh}.also .g{grid-template-columns:1fr 1fr}}
</style>
'''
def piece(k):
  p=P[k];n=escape(p['n']);im=lambda x:f'img/{x}.webp'
  th=''.join(f'<button type="button" data-photo="{x}" aria-pressed="{str(not i).lower()}" aria-label="Photo {i+1}"><img src="{im(x)}" alt="" loading="lazy"></button>' for i,x in enumerate(p['pics'])) if len(p['pics'])>1 else ''
  same=[q for q in P[k+1:]+P[:k] if q['c']==p['c']];rel=(same+[q for q in P[k+1:]+P[:k] if q['c']!=p['c']])[:4]
  return f'''<section class="piece"><div class="wrap"><img class="big-photo" src="{im(p['id'])}" alt="{n}" loading="lazy"><div class="tx"><a href="collection.html" data-cat="{p['c']}">{C[p['c']]}</a><h1>{n}</h1><p>{escape(p['d'])}</p>{f'<div class="thumbs">{th}</div>' if th else ''}<p>Ask us for the price, size and other finishes.</p><div class="btns"><button class="btn" type="button" data-add="{p['id']}">Add to your list</button><a class="btn ghost" href="order.html">Go to your list</a></div></div></div></section>
<section class="also"><div class="wrap"><h2>You may also like</h2><div class="g">'''+''.join(f'<a href="piece-{q["id"]}.html"><img src="{im(q["id"])}" alt="" loading="lazy">{escape(q["n"])}</a>' for q in rel)+'</div></div></section>\n'
S=[('home',hero),('home collection',coll),('craft',craft),('home craft',turn),('home',stack),('about',about),('home order',order)]
T={'home':('Hunarwood Handicrafts','Carved and painted wooden mirrors, lamps, tables, cabinets and tableware from Qambar, Swat, Pakistan.'),'collection':('Collection | Hunarwood',f'All {len(P)} wooden pieces: mirrors, lamps, tables, cabinets, shelves, tableware and wall art from Swat.'),'craft':('The craft | Hunarwood','Chip carving, raised painting and natural-edge wood from Swat, with pieces to turn in 3D.'),'about':('About | Hunarwood','Hunarwood is a wooden handicraft shop in Qambar, Swat, Pakistan.'),'order':('How to order | Hunarwood','Make a list of pieces and send it to Hunarwood for a price.')}
for p in P:T['piece-'+p['id']]=(p['n']+' | Hunarwood',p['d'])
tail=lambda pre='':pre+'<script src="products.js"></script>\n<script src="shop.js"></script>\n<script type="module" src="stacking-cards.js"></script>\n<script type="module" src="scene.js"></script>\n'
for d in('dist','preview'):
  shutil.rmtree(d,ignore_errors=True);shutil.copytree('site',d,ignore=shutil.ignore_patterns('index.html','hunarwood-logo-light.svg'))
# separate pages
search=re.compile(r'<meta name="claude:search".*?>\n')
for k,(t,d) in T.items():
  b=''.join(h for on,h in S if k in on.split()) if not k.startswith('piece-') else pcss+piece([p['id'] for p in P].index(k[6:]))
  if k in('collection','craft','order'):b=re.sub(r'<h2>(.*?)</h2>',r'<h1 class="h">\1</h1>',b,count=1)
  h=search.sub('',head).replace('<title>Hunarwood Handicrafts</title>',f'<title>{escape(t)}</title>')
  h=re.sub(r'(<meta name="description" content=").*?"',lambda m:m[1]+escape(d)+'"',h).replace('h2{font-size:clamp(34px','h2,.h{font-size:clamp(34px').replace('.craft h2','.craft h2,.craft .h')
  b=b.replace('.craft h2{','.craft h2,.craft .h{')
  tp=top.replace(f'<a href="{k}.html">',f'<a href="{k}.html" aria-current="page">',1)
  mods=tail()
  if k!='home':mods=mods.replace('<script type="module" src="stacking-cards.js"></script>\n','')
  if k not in('home','craft'):mods=mods.replace('<script type="module" src="scene.js"></script>\n','')
  open(f'dist/{"index" if k=="home" else k}.html','w').write(h.replace('<body>',f'<body data-page="{k}">')+tp+'<main>\n'+b+'</main>\n'+foot+mods+(hot if k in('home','order') else '')+'\n</body>\n</html>\n')
# preview: every page in one document, chosen by the address hash
def mark(on,h):return re.sub(r'<section ',f'<section data-on="{on}" ',h)
body=''.join(mark(a,h) for a,h in S)+pcss+''.join(mark('piece-'+p['id'],piece(i)) for i,p in enumerate(P))
one=head.replace('<body>','<body data-page="home">')+top+'<main>\n'+body+'</main>\n'+foot
one=re.sub(r'href="([a-z0-9-]+)\.html"',lambda m:f'href="#{"home" if m[1]=="index" else m[1]}"',one)
one=re.sub(r'name="claude:search" content=".*?"','name="claude:search" content="Multi-page website for Hunarwood, a wooden handicraft shop in Qambar, Swat, Pakistan. Carved 3D doors open on scroll, then a filterable collection, 3D models, stacking cards, craft, about and order pages, and a page for each piece with an enquiry list that writes an order message."',one)
R='''<script>
self.HW_SINGLE=true;
{const T='''+json.dumps({k:v[0] for k,v in T.items()})+''';
const show=first=>{const h=location.hash.slice(1);if(h&&!T[h]&&!first)return;const k=T[h]?h:'home';
document.body.dataset.page=k;document.title=T[k];
for(const s of document.querySelectorAll('[data-on]'))s.hidden=!s.dataset.on.split(' ').includes(k);
for(const a of document.querySelectorAll('.top nav a'))a.getAttribute('href')==='#'+k?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');
if(!first){scrollTo({top:0,behavior:'instant'});self.hunarPage?.()}};
addEventListener('hashchange',()=>show());show(true)}
</script>
'''
open('preview/index.html','w').write(one+tail(R)+hot+'\n</body>\n</html>\n')
print(len(T),'pages')
