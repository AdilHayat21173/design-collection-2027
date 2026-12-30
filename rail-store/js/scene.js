/* SCENE: camera, rail, spring physics and layout. 1 world unit = 1 CSS pixel, so layout reads like CSS. */
window.RailScene = class {
  constructor(el) {
    this.el = el; this.items = []; this.at = 0; this.open = false; this.tilt = 0; this.wall = new THREE.Color('#f1f1f1'); this.ptr = { x: 0, y: 0, on: false }; this.dip = 0; this.dv = 0; this.wallTo = this.wall.clone();
    this.calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const r = this.r = new THREE.WebGLRenderer({ canvas: el, alpha: true, antialias: true });
    r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.outputEncoding = THREE.sRGBEncoding;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(24, 1, 100, 9000);
    const key = this.key = new THREE.DirectionalLight('#fff', 0.85); key.position.set(-500, 700, 900);
    const rim = new THREE.DirectionalLight('#fff', 0.45); rim.position.set(900, 200, 200);
    this.scene.add(new THREE.AmbientLight('#fff', 0.62), key, rim);
    const steel = new THREE.MeshStandardMaterial({ color: '#23272e', roughness: 0.35, metalness: 0.2 });
    this.bar = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 1, 16).rotateZ(Math.PI / 2), steel);
    this.caps = [0, 1].map(() => new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 7, 24).rotateZ(Math.PI / 2), steel));
    this.scene.add(this.bar, ...this.caps); this.barX = { p: [0, 0], v: [0, 0], t: [0, 0] };
    new ResizeObserver(() => this.resize()).observe(el.parentElement);
    this.visible = true; new IntersectionObserver(e => this.visible = e[0].isIntersecting).observe(el);
    this.last = performance.now(); r.setAnimationLoop(t => this.frame(t));
  }
  get aniso() { return this.r.capabilities.getMaxAnisotropy(); }
  add(g) {
    const n = this.items.length, s = (p, k, c) => ({ p, v: 0, t: p, k, c });
    Object.assign(g, { x: s(innerWidth + 260 + n * 170, 46, 10.5), size: s(300, 70, 15), z: s(0, 70, 16), rot: s(-1.1, 42, 9.5), fade: s(0, 60, 16), swing: 0, sv: 0, wait: n * 0.11 });
    this.items.push(g); this.scene.add(g.root, g.shade); this.layout();
  }
  resize() {
    const b = this.el.parentElement; this.W = b.clientWidth; this.H = b.clientHeight; if (!this.W || !this.H) return;
    this.r.setSize(this.W, this.H, false); this.cam.aspect = this.W / this.H;
    this.cam.position.z = this.H / 2 / Math.tan(12 * Math.PI / 180); this.cam.updateProjectionMatrix();
    const first = !this.ready; this.ready = true; this.layout(); if (first) { this.barX.p = [...this.barX.t]; this.barX.p[1] = this.barX.p[0]; }
  }
  set(at, open) {
    const was = this.open; if (at != this.at) { const o = this.items[this.at]; if (o) { o.face = 0; o.free = null; o.tip = 0; } this.held = false; } this.at = at; this.open = open;
    if (open && !was) this.burst();
    if (!open && was) { this.dv += 90; this.items.forEach((g, i) => g.sv += (i <= at ? -1 : 1) * 0.9); }
    this.layout();
  }
  /* Click: the chosen jacket swings round and forward, the rail takes the tug, and neighbours are knocked outward in a wave. */
  burst() {
    if (this.calm) return; const g = this.items[this.at]; if (!g) return;
    this.spin(1); g.z.v += 700; g.size.v += this.H * 0.9; this.dv += 260; this.wave(g, 1.5);
    this.items.forEach((o, i) => { const d = i - this.at; if (d) { o.kick = { t: 0.05 * Math.abs(d) ** 0.7, v: Math.sign(d) * 3.4 / Math.sqrt(Math.abs(d)) }; } });
  }
  wave(g, power = 1) { if (this.calm || !g) return; g.u.uWave.value = power; g.u.uAge.value = 0; }
  press() { const g = this.items[this.at]; if (g && !this.calm) { g.size.v -= this.H * 0.75; this.dv += 60; this.wave(g, 1.1); } }
  nudge(i, dir) { const g = this.items[i]; if (g && !this.calm) g.sv += dir * 1.5; }
  /* Where the pointer sits on the front jacket, in the jacket's own units. */
  point(x, y, on) {
    const g = this.items[this.at]; if (!g) return; const s = g.size.p, lx = (x - g.x.p) / s, ly = -(y - this.railY) / s + 0.092;
    const over = on && Math.abs(lx) < g.aspect * 0.56 && ly < 0.02 && ly > -1.05;
    if (over && !this.ptr.on) this.wave(g, 0.9);
    this.ptr = { x: Math.max(-1, Math.min(1, lx / (g.aspect * 0.5))), y: Math.max(-1, Math.min(1, (ly + 0.5) * 2)), lx, ly, on: over }; return over;
  }
  spin(dir = 1) { const g = this.items[this.at]; if (!g || this.calm) return; g.free = null; g.face = 0; g.rot.t = 0; g.rot.p -= dir * Math.PI * 2; g.sv += dir * 1.3; }
  /* Finger or mouse down: the jacket follows it exactly. It can be caught mid-spin. */
  grab() { const g = this.items[this.at]; g.free = null; g.from = g.rot.p; this.held = true; }
  drag(dx, dy, v) { const g = this.items[this.at], k = this.grip; g.rot.p = g.from + dx * k; g.rot.v = Math.max(-9, Math.min(9, v * k)); g.tip = Math.max(-0.3, Math.min(0.3, dy * 0.0022)); }
  /* Finger up: keep the flick's speed, let friction slow it, then settle on whichever side is showing. */
  release(v) { const g = this.items[this.at]; this.held = false; g.tip = 0; g.free = this.calm ? 0 : Math.max(-24, Math.min(24, v * this.grip * 1.15)); if (this.calm) this.settle(g); }
  settle(g) { const k = Math.round((g.rot.p + (g.free || 0) * 0.16) / Math.PI); g.face = k % 2 ? Math.PI : 0; g.rot.p += g.face - k * Math.PI; g.rot.t = g.face; g.rot.v = g.free || 0; g.free = null; }
  get grip() { return this.W <= 700 ? 0.0135 : 0.0105; }
  /* Target position of every jacket for the current state. Springs do the travelling. */
  layout() {
    if (!this.ready || !this.items.length) return;
    const { W, H, items, at, open } = this, m = W <= 700, pad = m ? 18 : W * 0.05, x0 = pad, x1 = open && !m ? W * 0.58 : W - pad;
    this.railY = m ? 34 : Math.max(46, H * 0.085); this.barX.t = [x0, x1];
    const base = Math.min(m ? Math.max(190, H - this.railY - 292) : H * 0.68, W * (m ? 1.02 : 0.4)), wt = items.map((_, i) => i == at ? (m ? 2.4 : 1.9) : 1), sum = wt.reduce((a, b) => a + b);
    this.el.parentElement.style.setProperty('--under', this.railY + base * 1.03 + 'px');
    let run = 0;
    items.forEach((g, i) => {
      const on = i == at, fit = Math.min(1, 0.92 / g.aspect), slot = x0 + (x1 - x0) * (run + wt[i] / 2) / sum; run += wt[i];
      if (open) {
        const k = i < at ? i : i - 1, n = Math.max(1, items.length - 2);
        g.x.t = on ? (x0 + x1) / 2 : x0 + (x1 - x0) * (0.07 + 0.86 * k / n);
        g.size.t = base * fit * (on ? (m ? 1 : 1.13) : 0.56); g.z.t = on ? base * 0.3 : -90; g.fade.t = on ? 0 : 0.74; g.rot.t = on ? g.face || 0 : -1.05;
      } else {
        g.size.t = base * fit * (on ? 1 : 0.78); const edge = g.size.t * g.aspect * (on ? 0.5 : 0.24); g.x.t = Math.max(edge + 6, Math.min(W - edge - 6, slot)); g.z.t = on ? base * 0.42 : -Math.abs(i - at) * 12; g.fade.t = 0; g.rot.t = on ? g.face || 0 : -1.05;
      }
    });
  }
  nearest(x) { let b = 0, d = 1e9; this.items.forEach((g, i) => { const q = Math.abs(g.x.p - x); if (q < d) { d = q; b = i; } }); return b; }
  step(dt) {
    const go = s => { const a = (s.t - s.p) * s.k - s.v * s.c; s.v += a * dt; s.p += s.v * dt; return a; };
    this.items.forEach((g, i) => {
      if (g.wait > 0) { g.wait -= dt; return; }
      if (g.kick && (g.kick.t -= dt) <= 0) { g.sv += g.kick.v; g.kick = null; }
      if (this.calm) { for (const k of ['x', 'size', 'z', 'rot', 'fade']) g[k].p = g[k].t; return; }
      const a = go(g.x); go(g.size); go(g.z); go(g.fade); if (g.free != null) { g.rot.p += g.free * dt; g.rot.v = g.free; g.free *= Math.exp(-dt * 1.5); if (Math.abs(g.free) < 3) this.settle(g); } else if (!(this.held && i == this.at)) go(g.rot);
      /* A pendulum hung from a moving point: acceleration along the rail makes it swing. */
      g.sv += (-52 * g.swing - 2.6 * g.sv - Math.max(-9, Math.min(9, a * 0.0007))) * dt; g.swing += g.sv * dt;
    });
    this.dv += (-this.dip * 420 - this.dv * 11) * dt; this.dip += this.dv * dt;
    for (const e of [0, 1]) { const b = this.barX; b.v[e] += ((b.t[e] - b.p[e]) * 50 - b.v[e] * 13) * dt; b.p[e] = this.calm ? b.t[e] : b.p[e] + b.v[e] * dt; }
  }
  frame(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now; if (!this.visible || !this.ready) return;
    this.wall.lerp(this.wallTo, Math.min(1, dt * 5));
    for (let k = 0; k < 6; k++) this.step(dt / 6);
    const { W, H } = this, X = x => x - W / 2, y = H / 2 - this.railY - (this.calm ? 0 : this.dip), [a, b] = this.barX.p;
    this.bar.position.set(X((a + b) / 2), y, 0); this.bar.scale.x = Math.max(1, b - a); this.caps[0].position.set(X(a), y, 0); this.caps[1].position.set(X(b), y, 0);
    const lk = Math.min(1, dt * 5), P = this.ptr; this.key.position.x += ((P.on ? P.x * 1100 : -500) - this.key.position.x) * lk; this.key.position.y += ((P.on ? 350 + P.y * 600 : 700) - this.key.position.y) * lk;
    this.items.forEach((g, i) => {
      const f = this.cam.position.z / (this.cam.position.z - g.z.p), s = g.size.p / f, idle = this.calm ? 0 : Math.sin(now / 1300 + i * 1.7) * 0.008, on = i == this.at && !this.held;
      g.root.position.set(X(g.x.p) / f, y / f - s * 0.092, g.z.p); /* divided by f: forward jackets still meet the rail */ g.root.position.x += Math.sin(g.swing + idle) * -s * 0.09; g.root.scale.setScalar(s); g.root.rotation.z = g.swing + idle;
      g.lean = (g.lean || 0) + ((on ? (P.on ? P.x * 0.42 : this.tilt * 0.16) : 0) - (g.lean || 0)) * Math.min(1, dt * 7);
      g.pitch = (g.pitch || 0) + ((g.tip || (on && P.on ? -P.y * 0.13 : 0)) - (g.pitch || 0)) * Math.min(1, dt * 7); g.spin.rotation.x = this.calm ? 0 : g.pitch;
      const push = on && P.on && !this.calm ? 1 : 0, U = g.u; U.uPush.value += (push - U.uPush.value) * Math.min(1, dt * 9);
      if (push) { U.uHit.value.x += (P.lx - U.uHit.value.x) * Math.min(1, dt * 14); U.uHit.value.y += (P.ly - U.uHit.value.y) * Math.min(1, dt * 14); }
      U.uAge.value += dt; U.uWave.value *= Math.exp(-dt * 2.1);
      g.spin.rotation.y = g.rot.p + g.lean - Math.atan(g.root.position.x / this.cam.position.z); /* same visible angle anywhere on the rail */
      const w = Math.max(-0.9, Math.min(0.9, -g.rot.v * 0.07)); g.u.uTwist.value += (w - g.u.uTwist.value) * Math.min(1, dt * 14);
      g.u.uSway.value = Math.max(-0.12, Math.min(0.12, -g.sv * 0.035)); g.u.uTime.value = this.calm ? 0 : now / 1000 + i; g.u.uFade.value = Math.max(0, Math.min(1, g.fade.p)); g.u.uWall.value.copy(this.wall);
      const c = Math.abs(Math.cos(g.spin.rotation.y));
      g.shade.position.set(X(g.x.p) + s * (0.09 + Math.sin(g.swing) * 0.4), y - s * 0.64, -180); g.shade.scale.set(s * (0.4 + 0.6 * c), s, 1); g.shade.material.opacity = 0.2 * (1 - g.u.uFade.value);
    });
    this.r.render(this.scene, this.cam);
  }
};
