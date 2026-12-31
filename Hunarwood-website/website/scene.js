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

/* ===== Hero: the front-door photograph. Its two leaves are cut out, so they swing open into the shop ===== */
function hero(){
  const stage=$('stage'),r=renderer(stage),s=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.1,80);env(r,s,.5);r.shadowMap.enabled=false;
  s.background=new T.Color('#faf4e6');
  // Photo pixels to scene units. The origin is the threshold, in the middle of the doorway.
  const U=2.44/516,X=x=>(x-507)*U,Y=y=>(1046-y)*U,DOOR={l:339,m:514.5,r:675,t:530,b:1046},PIC={l:-205,r:1227,h:1280};
  const pic=(n,o={})=>new T.MeshBasicMaterial({map:n,toneMapped:false,...o}),flat=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
  let left=3;const photo=n=>{const t=load.load(n,()=>{if(!--left){stage.classList.add('ready');redraw()}});t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
  const wood=tex('tex/wood.jpg');wood.wrapS=wood.wrapT=T.RepeatWrapping;
  const plain=new T.MeshStandardMaterial({map:wood,roughness:.6,color:'#8d7f70'}),dark=flat('#2b150a'),edge=flat('#4a2611');
  const box=(w,h,d,m,x,y,z)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);return b};
  // the wall, with a hole where the doors are
  const pts=(l,t,r,b)=>[[l,b],[r,b],[r,t],[l,t]].map(([x,y])=>new T.Vector2(X(x),Y(y)));
  const shape=new T.Shape(pts(PIC.l,0,PIC.r,PIC.h));shape.holes.push(new T.Path(pts(DOOR.l,DOOR.t,DOOR.r,DOOR.b)));
  const wg=new T.ShapeGeometry(shape),uv=wg.attributes.uv,po=wg.attributes.position;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(po.getX(i)/U+507-PIC.l)/(PIC.r-PIC.l),1-(1046-po.getY(i)/U)/PIC.h);
  s.add(new T.Mesh(wg,pic(photo('tex/front.webp'))));
  // the photo fades into plain ivory, which carries on past its edges
  const rest=new T.Shape([[-30,-20],[30,-20],[30,20],[-30,20]].map(a=>new T.Vector2(...a)));rest.holes.push(new T.Path(pts(DOOR.l,DOOR.t,DOOR.r,DOOR.b)));const bg=new T.Mesh(new T.ShapeGeometry(rest),flat('#faf4e6'));bg.position.z=-.01;s.add(bg);
  // the depth of the doorway
  const H=Y(DOOR.t),dl=X(DOOR.l),dr=X(DOOR.r);
  s.add(box(.05,H,.3,dark,dl-.025,H/2,-.152),box(.05,H,.3,dark,dr+.025,H/2,-.152),box(dr-dl+.1,.05,.3,dark,(dl+dr)/2,H+.025,-.152));
  // two leaves, hinged at the outer edges, opening away from the visitor
  const leaves=[[-1,dl,X(DOOR.m),'l'],[1,dr,X(DOOR.m),'r']].map(([sg,x,mid,n])=>{
    const p=new T.Group(),w=Math.abs(mid-x),t=photo(`tex/door-${n}.webp`),front=pic(t),back=pic(t,{color:'#6d5a4c'});
    p.position.set(x,0,-.035);p.add(box(w,H,.055,[edge,edge,edge,edge,front,back],-sg*w/2,H/2,0));s.add(p);return{p,sg,front}});
  // inside: a warm room with the pieces hung facing the visitor
  const room=new T.Group();room.position.z=-.03;s.add(room);
  const paint=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return pic(t)};
  const panels=(n,a,b)=>paint(1024,512,(g,w,h)=>{const k=g.createLinearGradient(0,0,0,h);k.addColorStop(0,a);k.addColorStop(1,b);g.fillStyle=k;g.fillRect(0,0,w,h);
    const pw=w/n;for(let i=0;i<n;i++)for(const[y,q]of n>1?[[40,330],[400,80]]:[[34,385]])for(const[o,c,l]of[[0,'#c9ab76',3],[3,'#fffaf0',2]]){g.strokeStyle=c;g.lineWidth=l;g.strokeRect(i*pw+16+o,y+o,pw-32-2*o,q-2*o)}});
  const RW=4.7,RH=4.4,BACK=-9.4,len=-BACK;
  const far=new T.Mesh(new T.PlaneGeometry(RW*2,RH),panels(1,'#f3e3c4','#faf0dc'));far.position.set(0,RH/2,BACK);room.add(far);
  const side=panels(5,'#e9d6b2','#f3e5c9');for(const x of[-1,1]){const w=new T.Mesh(new T.PlaneGeometry(len,RH),side);w.position.set(x*RW,RH/2,BACK/2);w.rotation.y=-x*Math.PI/2;room.add(w)}
  const floor=new T.Mesh(new T.PlaneGeometry(RW*2,len),paint(1024,1024,(g,w,h)=>{g.fillStyle='#ecdcbd';g.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%2){g.fillStyle='#e2cda6';g.fillRect(i*128,j*128,128,128)}
    g.strokeStyle='#8a5a2c';g.lineWidth=14;g.strokeRect(300,60,424,904);g.fillStyle='#7a2f1c';g.fillRect(307,67,410,890);g.strokeStyle='#d9a14b';g.lineWidth=6;g.strokeRect(330,90,364,844);g.fillStyle='#d9a14b';for(let y=150;y<900;y+=90){g.beginPath();g.moveTo(512,y-34);g.lineTo(552,y);g.lineTo(512,y+34);g.lineTo(472,y);g.fill()}}));
  floor.rotation.x=-Math.PI/2;floor.position.set(0,0,BACK/2);room.add(floor);
  const roof=new T.Mesh(new T.PlaneGeometry(RW*2,len),flat('#f5e9d0'));roof.rotation.x=Math.PI/2;roof.position.set(0,RH,BACK/2);room.add(roof);
  // each photo keeps its own shape inside its frame
  const hang=(n,x,y,w,h)=>{const m=pic(null,{color:'#d9c7a4'}),im=new T.Mesh(new T.PlaneGeometry(w,h),m);im.position.set(x,y,BACK+.13);room.add(box(w+.16,h+.16,.1,plain,x,y,BACK+.06),im);
    const t=load.load(`img/${n}.webp`,()=>{const k=t.image.width/t.image.height/(w/h);if(k>1){t.repeat.x=1/k;t.offset.x=(1-1/k)/2}else{t.repeat.y=k;t.offset.y=(1-k)/2}m.map=t;m.color.set('#fff');m.needsUpdate=true;redraw()});t.colorSpace=T.SRGBColorSpace;t.anisotropy=8};
  hang('tall-painted-cabinet',0,2.02,1.42,1.78);hang('walnut-armchair',-1.78,2.02,1.42,1.78);hang('carved-leg-coffee-tables',1.78,2.02,1.42,1.78);hang('eight-point-star-mirror',-3.56,2.02,1.42,1.78);hang('sculpted-lounge-chair',3.56,2.02,1.42,1.78);
  const sun=new T.DirectionalLight('#fff0d8',2.4);sun.position.set(-3,5,7);s.add(sun);
  let p=0,q=calm?.2:0,mx=0,my=0,sx=0,sy=0,vis=true,run=false,z0=7,x0=0,y0=1.8;
  const tan=Math.tan(Math.PI/10);
  const size=()=>{const w=stage.clientWidth,h=stage.clientHeight;if(!w)return;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
    // Wide screens: the doors stand right of the text. Narrow ones: below it, however tall the text is.
    let V=950,base=1130;
    if(w>820)V=Math.max(V,1150/cam.aspect);else{base=1105;const say=$('say'),t=clamp((say.offsetTop+say.offsetHeight+18)/h,0,.62);V=Math.max((base-232)/(1-t),690/cam.aspect)}
    z0=V*U/2/tan;y0=Y(base-V/2);x0=w>820?-.175*V*U*cam.aspect:0;kick()};
  const read=()=>{if(!calm){const b=$('hero').getBoundingClientRect();p=clamp((parseFloat(getComputedStyle(stage).top)-b.top)/(b.height-stage.clientHeight))}};
  function frame(){
    run=false;read();
    q+=(p-q)*(calm?1:.14);sx+=(mx-sx)*.07;sy+=(my-sy)*.07;
    const o=calm?.3:span(q,.02,.5),go=span(q,.2,.92),mid=1-span(q,.04,.4),still=1-go;
    for(const{p:l,sg,front}of leaves){const a=o*1.78;l.rotation.y=-sg*a;const k=1-.5*Math.sin(Math.min(a,Math.PI/2));front.color.setRGB(k,k,k)}
    cam.position.set(x0*mid+sx*.12*still,y0+(1.42-y0)*span(q,.1,.7)+sy*.06*still,z0+(-3.1-z0)*go);
    cam.lookAt(cam.position.x+sx*.05,cam.position.y,cam.position.z-8);
    $('say').style.opacity=1-span(q,.04,.18);$('say').style.visibility=q>.18?'hidden':'visible';
    $('inside').style.opacity=span(q,.86,.97);$('inside').style.visibility=q>.86?'visible':'hidden';
    r.render(s,cam);
    if(vis&&(Math.abs(p-q)>.0004||Math.abs(mx-sx)>.002||Math.abs(my-sy)>.002))kick();
  }
  const kick=()=>{if(!run&&vis){run=true;requestAnimationFrame(frame)}};
  const old=redraw;redraw=()=>{old();kick()};
  const ro=new ResizeObserver(size);ro.observe(stage);ro.observe($('say'));addEventListener('scroll',kick,{passive:true});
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
