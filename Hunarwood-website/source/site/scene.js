import * as T from './vendor/three.module.min.js';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
const $=i=>document.getElementById(i), root=document.documentElement, calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(calm)root.classList.add('calm');
const load=new T.TextureLoader(), clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), ease=t=>t*t*(3-2*t), span=(p,a,b)=>ease(clamp((p-a)/(b-a)));
let redraw=()=>{};
const tex=(n,srgb=true)=>{const t=load.load(n,()=>redraw());if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
function renderer(el){
  const r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
  r.setPixelRatio(Math.min(devicePixelRatio,2));r.toneMapping=T.ACESFilmicToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;el.appendChild(r.domElement);return r;
}
const env=(r,s,k)=>{const g=new T.PMREMGenerator(r);s.environment=g.fromScene(new RoomEnvironment(),.04).texture;s.environmentIntensity=k};
const shadow=o=>{o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}});return o};

/* ===== Hero: carved doors that open into the shop ===== */
function hero(){
  const stage=$('stage'),r=renderer(stage),s=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.1,80);env(r,s,.38);
  const teal=new T.Color('#faf4e6'),white=teal;s.background=teal.clone();s.fog=new T.Fog(teal.clone(),12,30);
  const wood=tex('tex/wood.jpg');wood.wrapS=wood.wrapT=T.RepeatWrapping;
  const plain=new T.MeshStandardMaterial({map:wood,roughness:.6,color:'#8d7f70'});
  const carved=(n,x=1,y=1)=>{const o={};for(const[k,f,c]of[['map','',true],['normalMap','-n',false]]){const t=tex(`tex/${n}${f}.jpg`,c);t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.repeat.set(x,y);o[k]=t}return new T.MeshStandardMaterial({...o,roughness:.6,normalScale:new T.Vector2(1.3,1.3)})};
  const box=(w,h,d,m,x,y,z)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);return b};
  const g=new T.Group();s.add(g);
  const W=1.12,H=2.44,D=.12;                       // one door leaf
  const hinge=[-1,1].map(sg=>{
    const p=new T.Group();p.position.set(sg*W,0,0);const face=carved(sg<0?'leaf-l':'leaf-r');
    const leaf=box(W-.012,H+.05,D,[plain,plain,plain,plain,face,face],-sg*W/2,H/2+.06,0);p.add(leaf);
    const brass=new T.MeshStandardMaterial({color:'#d59b38',metalness:1,roughness:.28});
    const rr=new T.Mesh(new T.TorusGeometry(.085,.013,12,40),brass);rr.position.set(-sg*(W-.15),H*.5-.02,D/2+.03);rr.rotation.x=-.12;
    const kn=new T.Mesh(new T.SphereGeometry(.03,20,14),brass);kn.position.set(-sg*(W-.15),H*.5+.065,D/2+.02);p.add(rr,kn);g.add(p);return p});
  // frame: carved jambs, turned posts, lintel, scalloped crest
  const jm=carved('jamb',1,1),lm=carved('lintel',1.5,1);
  for(const x of[-1,1]){
    g.add(box(.3,H+.12,.3,[jm,jm,plain,plain,jm,jm],x*(W+.16),(H+.12)/2,-.04));
    const pr=[[.17,0],[.17,.16],[.13,.2],[.15,.26],[.1,.34],[.13,.5],[.15,.62],[.12,.74],[.085,.8],[.12,.86],[.085,.92],[.1,1.3],[.105,1.7],[.085,1.86],[.12,1.92],[.085,1.98],[.12,2.06],[.15,2.18],[.13,2.32],[.09,2.4],[.16,2.46],[.16,2.56]].map(a=>new T.Vector2(...a));
    const post=new T.Mesh(new T.LatheGeometry(new T.SplineCurve(pr).getPoints(120),40),plain);post.position.set(x*(W+.49),0,.06);g.add(post);
    const fin=new T.Mesh(new T.LatheGeometry(new T.SplineCurve([[.001,.52],[.03,.46],[.05,.4],[.13,.28],[.15,.18],[.09,.06],[.13,.03],[.13,0]].reverse().map(a=>new T.Vector2(...a))).getPoints(60),36),plain);fin.position.set(x*(W+.49),2.9,.06);g.add(fin);
  }
  g.add(box(2*W+1.36,.36,.38,[plain,plain,plain,plain,lm,lm],0,H+.3,0));
  const c=new T.Shape(),n=7,R=1.18;c.moveTo(-R,0);
  for(let i=0;i<n;i++){const a=Math.PI*(1-i/n),b=Math.PI*(1-(i+1)/n),p=t=>[Math.cos(t)*R,Math.sin(t)*.56],q=p((a+b)/2),e=p(b);c.quadraticCurveTo(q[0]*1.2,q[1]*1.34,e[0],e[1])}
  c.lineTo(-R,0);
  const crest=new T.Mesh(new T.ExtrudeGeometry(c,{depth:.14,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:3,curveSegments:16}),plain);crest.position.set(0,H+.48,-.06);g.add(crest);
  // carved petals and painted dots on the crest
  const petal=new T.SphereGeometry(1,20,12),P=['#a5261c','#12736d','#f2ad2e'].map(c=>new T.MeshStandardMaterial({color:c,roughness:.36}));
  for(let i=0;i<9;i++){const a=Math.PI*(i+.5)/9,m=new T.Mesh(petal,P[i%3]);m.scale.set(.18,.05,.035);m.position.set(Math.cos(a)*.52,H+.55+Math.sin(a)*.3,.1);m.rotation.z=Math.atan2(Math.sin(a)*.58,Math.cos(a));g.add(m);
    const d=new T.Mesh(petal,P[(i+2)%3]);d.scale.set(.03,.03,.03);d.position.set(Math.cos(a)*.88,H+.55+Math.sin(a)*.44,.1);g.add(d)}
  const hub=new T.Mesh(petal,P[2]);hub.scale.set(.13,.13,.05);hub.position.set(0,H+.6,.1);g.add(hub);
  // wall with the opening cut out, and floor
  const flat=c=>new T.MeshBasicMaterial({color:c,toneMapped:false,fog:false}),shade=()=>new T.ShadowMaterial({color:'#4a2a12',opacity:.28,fog:false});
  const wall=new T.Shape([[-16,-.3],[16,-.3],[16,12],[-16,12]].map(a=>new T.Vector2(...a)));wall.holes.push(new T.Path([[-W-.05,0],[-W-.05,H+.15],[W+.05,H+.15],[W+.05,0]].map(a=>new T.Vector2(...a))));
  const wg=new T.ExtrudeGeometry(wall,{depth:.3,bevelEnabled:false}),wa=new T.Mesh(wg,flat('#faf4e6')),ws=new T.Mesh(wg,shade());wa.position.z=-.38;ws.position.z=-.378;g.add(wa,ws);
  g.add(box(2*W+1.9,.1,1.3,plain,0,-.05,.35));
  for(const[m,y]of[[flat('#eadcc0'),-.1],[shade(),-.098]]){const f=new T.Mesh(new T.PlaneGeometry(40,24),m);f.rotation.x=-Math.PI/2;f.position.set(0,y,11.6);g.add(f)}
  shadow(g);
  // inside: a bright room hung with pieces from the collection
  const room=new T.Group();s.add(room);
  const glow=new T.Mesh(new T.PlaneGeometry(26,16),flat('#faf4e6'));glow.position.set(0,3,-17);room.add(glow);
  const lw=flat('#f4e9d4');
  for(const x of[-1,1]){const w=new T.Mesh(new T.PlaneGeometry(17,7),lw);w.position.set(x*3.3,3.4,-9);w.rotation.y=-x*Math.PI/2;room.add(w)}
  const rf=new T.Mesh(new T.PlaneGeometry(6.6,17),flat('#eadcc0'));rf.rotation.x=-Math.PI/2;rf.position.set(0,-.02,-9);room.add(rf);
  const names=['eight-point-star-mirror','petal-edge-tables','painted-floor-lamp','painted-chest-of-drawers','cusped-arch-mirror','painted-tea-set','painted-door-panel','tall-painted-cabinet'];
  const pics=names.map((nm,i)=>{const x=i%2?1:-1,q=new T.Group(),im=new T.Mesh(new T.PlaneGeometry(1.5,1.9),new T.MeshBasicMaterial({map:tex(`img/${nm}.webp`),fog:false,toneMapped:false}));
    im.material.map.repeat.set(1,.98);im.position.z=.045;q.add(box(1.66,2.06,.08,plain,0,0,0),im);q.position.set(x*(1.98+(i>>1)*.05),1.5,-2.5-(i>>1)*2.7-(i%2)*.9);q.rotation.y=-x*.82;room.add(q);return q});
  // the far wall
  [['live-edge-ring-lamp',-2.15],['painted-floral-mirror',0],['calligraphy-wall-panel',2.15]].forEach(([nm,x])=>{const f=new T.Mesh(new T.PlaneGeometry(1.7,2.15),new T.MeshBasicMaterial({map:tex(`img/${nm}.webp`),fog:false,toneMapped:false}));f.position.set(x,2.5,-14.9);if(nm[0]==='c'){f.material.map.repeat.set(.6,1);f.material.map.offset.set(.2,0)}const b=box(1.86,2.31,.08,plain,x,2.5,-14.95);room.add(b,f)});
  const sun=new T.DirectionalLight('#fff0d8',3.1);sun.position.set(-4.5,6.5,7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-4});sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;s.add(sun);
  const warm=new T.PointLight('#ffc678',16,12,1.6);warm.position.set(0,2,-1.7);s.add(warm);
  const fill=new T.PointLight('#fff1dc',30,20,1.4);fill.position.set(0,3.6,-7);s.add(fill);
  let p=0,q=calm?.2:0,mx=0,my=0,sx=0,sy=0,vis=true,run=false,wide=true;
  const size=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w)return;wide=w>820;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();kick()};
  const read=()=>{if(!calm){const b=$('hero').getBoundingClientRect();p=clamp((parseFloat(getComputedStyle(stage).top)-b.top)/(b.height-stage.clientHeight))}};
  function frame(){
    run=false;read();
    q+=(p-q)*(calm?1:.14);sx+=(mx-sx)*.07;sy+=(my-sy)*.07;
    const o=calm?.3:.07+.93*span(q,.03,.5),go=span(q,.24,.92);
    hinge[0].rotation.y=-o*1.92;hinge[1].rotation.y=o*1.92;
    const narrow=clamp(1.2-cam.aspect,0,.8),z0=8.2+narrow*7.5,shift=wide?1.72*(1-span(q,.06,.36)):0,lift=wide?0:1.05*(1-span(q,.06,.36));
    cam.position.set(-shift+sx*.32*(1-go),1.62+sy*.16*(1-go)+lift*.6,z0+(-5.6-z0)*go);
    cam.lookAt(-shift+sx*.1,1.62+lift,cam.position.z-8);
    const f=span(q,.72,.98);s.fog.color.copy(teal).lerp(white,span(q,.4,.7));s.fog.near=12+go*4;s.background.copy(teal).lerp(white,f);
    $('say').style.opacity=1-span(q,.05,.2);$('say').style.visibility=q>.2?'hidden':'visible';
    $('inside').style.opacity=span(q,.84,.96);$('inside').style.visibility=q>.84?'visible':'hidden';
    pics.forEach((m,i)=>{m.position.y=1.5+(calm?0:Math.sin(q*9+i)*.05)});
    r.render(s,cam);
    if(vis&&(Math.abs(p-q)>.0004||Math.abs(mx-sx)>.002||Math.abs(my-sy)>.002))kick();
  }
  const kick=()=>{if(!run&&vis){run=true;requestAnimationFrame(frame)}};
  const old=redraw;redraw=()=>{old();kick()};
  new ResizeObserver(size).observe(stage);addEventListener('scroll',kick,{passive:true});
  if(!calm)stage.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){mx=e.clientX/innerWidth*2-1;my=1-e.clientY/innerHeight*2;kick()}});
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;kick()}).observe(stage);
  $('opendoors').onclick=()=>calm?$('s-coll').scrollIntoView():scrollTo({top:($('hero').offsetHeight-stage.clientHeight)*.97,behavior:'smooth'});
  size();
}

/* ===== Viewer: pieces rebuilt in 3D from their own photographs ===== */
function viewer(){
  const el=$('view'),r=renderer(el),s=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,60);env(r,s,.42);
  const M=(n,o={})=>new T.MeshStandardMaterial({map:tex(`tex/${n}.jpg`),roughness:.5,side:T.DoubleSide,...o}),C=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.5,...o});
  // a quad from 4 corners: top-left, top-right, bottom-right, bottom-left
  const quad=(a,b,c,d,m,u=[0,1,1,0])=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...d,...c,...a,...c,...b],3));const[u0,v1,u1,v0]=u;g.setAttribute('uv',new T.Float32BufferAttribute([u0,v1,u0,v0,u1,v0,u0,v1,u1,v0,u1,v1],2));g.computeVertexNormals();return new T.Mesh(g,m)};
  const ringOf=(w1,d1,y1,w2,d2,y2,L,S)=>{const g=new T.Group(),k=(w,d,y)=>[[-w,y,d],[w,y,d],[w,y,-d],[-w,y,-d]].map(a=>[a[0]/2,a[1],a[2]/2]),A=k(w1,d1,y1),B=k(w2,d2,y2);for(let i=0;i<4;i++){const j=(i+1)%4;g.add(quad(A[i],A[j],B[j],B[i],i%2?S:L))}return g};
  const flat=(w,d,y,m)=>quad([-w/2,y,-d/2],[w/2,y,-d/2],[w/2,y,d/2],[-w/2,y,d/2],m);
  const builds={
    tissue(){const g=new T.Group();
      g.add(flat(2.5,1.36,.93,M('tissue-top',{roughness:.45})),ringOf(2.5,1.36,.93,2.66,1.52,.78,M('tissue-long-lid'),M('tissue-short-lid')),
        ringOf(2.62,1.48,.78,2.56,1.42,.14,M('tissue-long',{roughness:.45}),M('tissue-short',{roughness:.45})),flat(2.66,1.52,.78,C('#3a1110')),flat(2.76,1.62,.13,C('#35100d')),
        ringOf(2.68,1.54,.14,2.76,1.62,0,M('tissue-long-base'),M('tissue-short-base')));g.position.y=-.46;return g},
    cabinet(){const g=new T.Group(),w=1.85,h=2,d=.6,S=M('cabinet-side',{roughness:.62}),wood=M('wood',{roughness:.6,color:'#a97f60'});
      const F=M('cabinet-front',{roughness:.6});F.normalMap=tex('tex/cabinet-front-n.jpg',false);F.normalScale.set(.9,.9);
      const b=new T.Mesh(new T.BoxGeometry(w,h,d),[S,S,wood,wood,F,wood]);
      // the plain edge of the side belongs next to the front, so the right side is mirrored
      const uv=b.geometry.attributes.uv;for(let i=0;i<4;i++)uv.setX(i,1-uv.getX(i));g.add(b);return g},
    coaster(){const g=new T.Group(),w=2,h=.62,t=.1,N=M('coaster-notch'),S=M('coaster-side'),red=C('#7d1a17',{roughness:.38});
      const pan=(x0,x1,y0,y1)=>{const q=new T.Mesh(new T.BoxGeometry(x1-x0,y1-y0,t),[red,red,red,red,N,red]);q.position.set((x0+x1)/2,(y0+y1)/2,0);const uv=q.geometry.attributes.uv;for(let i=16;i<20;i++){uv.setXY(i,(uv.getX(i)?x1:x0)/w+.5,(uv.getY(i)?y1:y0)/h)}return q};
      for(const k of[0,1]){const f=new T.Group();f.add(pan(-w/2,-.26,0,h),pan(.16,w/2,0,h),pan(-.26,.16,0,.13));f.position.z=k?-w/2+t/2:w/2-t/2;f.rotation.y=k*Math.PI;g.add(f);
        const e=new T.Mesh(new T.BoxGeometry(w-2*t,h,t),[red,red,red,red,S,red]);e.position.set((k?-1:1)*(w/2-t/2),h/2,0);e.rotation.y=(k?-1:1)*Math.PI/2;g.add(e)}
      const fl=new T.Mesh(new T.BoxGeometry(w-.1,.05,w-.1),red);fl.position.y=.03;g.add(fl);
      const top=M('coaster-top',{roughness:.28}),edge=C('#6a1613'),pale=C('#b9aea2');
      for(let i=0;i<6;i++){const c=new T.Mesh(new T.BoxGeometry(w-.26,.075,w-.26),[edge,edge,i==5?top:edge,edge,edge,edge]);c.position.y=.1+i*.088;c.rotation.y=i==5?Math.PI/4*0:0;g.add(c)}
      g.position.y=-.3;return g}
  };
  const L=[['tissue','Painted tissue box','painted-tissue-box',.62],['coaster','Painted coaster set','coaster-set',.66],['cabinet','Carved key cabinet','carved-key-cabinet',.2]],made={},hold=new T.Group();s.add(hold);
  const sun=new T.DirectionalLight('#fff3e0',2.6);sun.position.set(-3,5,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;s.add(sun);
  const back=new T.DirectionalLight('#ffd9a0',1.2);back.position.set(4,2,-4);s.add(back);
  const sh=new T.Mesh(new T.PlaneGeometry(14,14),new T.ShadowMaterial({color:'#4a2a12',opacity:.3}));sh.rotation.x=-Math.PI/2;sh.receiveShadow=true;s.add(sh);
  let at=0,ry=-.62,rx=.62,vy=0,gy=null,gx=null,drag=null,vis=false,run=false,last=0,idle=!calm;
  $('picks').innerHTML=L.map((l,i)=>`<button type="button" aria-pressed="${!i}">${l[1]}</button>`).join('');
  const pick=i=>{at=i;[...$('picks').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j));const k=L[i][0];made[k]??=shadow(builds[k]());hold.clear();hold.add(made[k]);sh.position.y=k==='cabinet'?-1.02:k==='tissue'?-.47:-.31;rx=L[i][3];ry=-.62;gy=null;el.setAttribute('aria-label',`3D model: ${L[i][1]}`);kick()};
  $('picks').onclick=e=>{const i=[...$('picks').children].indexOf(e.target.closest('button'));if(i>=0)pick(i)};
  const nudge=d=>{idle=false;gy=(gy??ry)+d;if(calm)ry=gy;kick()};
  $('left').onclick=()=>nudge(-.6);$('right').onclick=()=>nudge(.6);
  $('add3d').onclick=()=>{self.hunar.add(L[at][2]);$('add3d').textContent='Added to your list';setTimeout(()=>$('add3d').textContent='Add to your list',1800)};
  el.onpointerdown=e=>{drag=[e.clientX,e.clientY];idle=false;gy=null;vy=0;el.setPointerCapture(e.pointerId)};
  el.onpointermove=e=>{if(!drag)return;vy=(e.clientX-drag[0])*.009;ry+=vy;if(e.pointerType==='mouse')rx=clamp(rx+(e.clientY-drag[1])*.006,-.05,1.35);drag=[e.clientX,e.clientY];kick()};
  el.onpointerup=el.onpointercancel=()=>{drag=null;kick()};
  function frame(t){
    run=false;const dt=Math.min(50,t-last);last=t;
    if(!drag){if(gy!=null){ry+=(gy-ry)*.14;if(Math.abs(gy-ry)<.001)gy=null}else if(Math.abs(vy)>.0004&&!calm){ry+=vy;vy*=.94}else if(idle)ry+=dt*.00022}
    hold.rotation.y=ry;const d=(L[at][0]==='cabinet'?6.1:5.6)*Math.max(1,1.18/cam.aspect);
    cam.position.set(0,Math.sin(rx)*d,Math.cos(rx)*d);cam.lookAt(0,L[at][0]==='cabinet'?-.05:-.08,0);r.render(s,cam);
    if(vis&&(idle||drag||gy!=null||Math.abs(vy)>.0004))kick();
  }
  const kick=()=>{if(!run&&vis){run=true;requestAnimationFrame(frame)}};
  const old=redraw;redraw=()=>{old();kick()};
  new ResizeObserver(()=>{const w=el.clientWidth,h=el.clientHeight;if(!w)return;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();kick()}).observe(el);
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;kick()}).observe(el);
  pick(0);
}
const plan=(f,no)=>{try{f()}catch(e){console.warn(e);no()}};
if($('hero'))plan(hero,()=>{root.classList.add('nogl');$('opendoors').onclick=()=>$('s-coll').scrollIntoView()});
const lazy=new IntersectionObserver(e=>{if(!e[0].isIntersecting)return;lazy.disconnect();
  plan(viewer,()=>{$('view').innerHTML='<img src="img/painted-tissue-box-close-up.webp" alt="Painted tissue box">';document.querySelector('.spin').hidden=true})},{rootMargin:'900px'});
if($('s-turn'))lazy.observe($('s-turn'));
