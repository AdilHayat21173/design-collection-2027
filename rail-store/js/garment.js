/* GARMENT: turns one transparent photo into a 3D jacket.
   1. crop to the jacket   2. measure each pixel's distance to the outline   3. inflate by that distance
   4. mirror it for the back   5. bend it in the vertex shader so the hem lags behind the hanger. */
window.Garment = (() => {
  const GRID = 150, SEG = innerWidth <= 700 ? 90 : 150;

  const loadImage = src => new Promise((ok, no) => {
    const im = new Image(), remote = /^https?:/.test(src);
    if (remote) im.crossOrigin = 'anonymous';
    im.onload = () => ok(im); im.onerror = () => no(new Error('Photo did not load: ' + src));
    im.src = remote ? src + (src.includes('?') ? '&' : '?') + 'rail=1' : src;
  });
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  function crop(im) {
    const c = canvas(im.naturalWidth, im.naturalHeight), x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data;
    let l = c.width, t = c.height, r = 0, b = 0;
    for (let i = 3, n = 0; i < d.length; i += 4, n++) if (d[i] > 60) {
      const px = n % c.width, py = (n / c.width) | 0;
      if (px < l) l = px; if (px > r) r = px; if (py < t) t = py; if (py > b) b = py;
    }
    const w = r - l + 1, h = b - t + 1, out = canvas(w + 8, h + 8);
    out.getContext('2d').drawImage(c, l, t, w, h, 4, 4, w, h);
    return out;
  }

  /* Cut-out photos carry a pale fringe. Push solid interior colour outward over it, and keep the outline as a separate mask. */
  function bleed(photo) {
    const w = photo.width, h = photo.height, solid = canvas(w, h), sx = solid.getContext('2d'); sx.drawImage(photo, 0, 0);
    const im = sx.getImageData(0, 0, w, h), mask = canvas(w, h), mx = mask.getContext('2d'), m = mx.createImageData(w, h);
    for (let i = 0; i < im.data.length; i += 4) { const a = im.data[i + 3]; m.data[i] = m.data[i + 1] = m.data[i + 2] = a; m.data[i + 3] = 255; if (a < 250) im.data[i + 3] = 0; }
    sx.putImageData(im, 0, 0); mx.putImageData(m, 0, 0);
    const tight = canvas(w, h), tx = tight.getContext('2d'); tx.drawImage(solid, 0, 0); tx.globalCompositeOperation = 'destination-in';
    for (const [x, y] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) tx.drawImage(solid, x, y);
    const color = canvas(w, h), c = color.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(tight, 0, 0, w, h);
    for (const q of [14, 9, 6, 4, 2, 1]) for (let k = 0; k < 8; k++) c.drawImage(tight, Math.cos(k * Math.PI / 4) * q, Math.sin(k * Math.PI / 4) * q);
    c.drawImage(tight, 0, 0); return { color, mask };
  }

  /* Height field from a two-pass chamfer distance transform, then smoothed so light rolls over it. */
  function inflate(photo) {
    const gw = GRID, gh = Math.round(GRID * photo.height / photo.width), c = canvas(gw, gh), x = c.getContext('2d');
    x.drawImage(photo, 0, 0, gw, gh);
    const px = x.getImageData(0, 0, gw, gh).data, d = new Float32Array(gw * gh), at = (i, j) => i < 0 || j < 0 || i >= gw || j >= gh ? 0 : d[j * gw + i];
    for (let n = 0; n < d.length; n++) d[n] = px[n * 4 + 3] > 110 ? 1e4 : 0;
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const n = j * gw + i; if (d[n]) d[n] = Math.min(d[n], at(i - 1, j) + 1, at(i, j - 1) + 1, at(i - 1, j - 1) + 1.41, at(i + 1, j - 1) + 1.41); }
    for (let j = gh - 1; j >= 0; j--) for (let i = gw - 1; i >= 0; i--) { const n = j * gw + i; if (d[n]) d[n] = Math.min(d[n], at(i + 1, j) + 1, at(i, j + 1) + 1, at(i + 1, j + 1) + 1.41, at(i - 1, j + 1) + 1.41); }
    /* RIM stays flat so the front and back shells meet with no gap. */
    const RIM = 3.4, R = gw * 0.17; let h = d.map(v => { const k = 1 - Math.min(Math.max(v - RIM, 0) / R, 1); return Math.sqrt(1 - k * k); });
    for (let p = 0; p < 9; p++) { const o = h.slice(); for (let j = 1; j < gh - 1; j++) for (let i = 1; i < gw - 1; i++) { const n = j * gw + i; if (d[n] > RIM) h[n] = (o[n] * 2 + o[n - 1] + o[n + 1] + o[n - gw] + o[n + gw]) / 6; } }
    let sx = 0, sn = 0;
    for (let j = 0; j < gh * 0.06; j++) for (let i = 0; i < gw; i++) if (d[j * gw + i]) { sx += i; sn++; }
    return { neck: sn ? sx / sn / gw : 0.5, sample(u, v) {
      const fx = Math.min(u * gw, gw - 1.001), fy = Math.min(v * gh, gh - 1.001), i = fx | 0, j = fy | 0, a = fx - i, b = fy - j;
      return h[j * gw + i] * (1 - a) * (1 - b) + h[j * gw + i + 1] * a * (1 - b) + h[(j + 1) * gw + i] * (1 - a) * b + h[(j + 1) * gw + i + 1] * a * b;
    } };
  }

  /* No back photo: rebuild a back from the front's own fabric. The zip, collar opening and lining in the middle
     are covered by cloth mirrored in from either side, row by row, so quilting lines carry straight across. */
  function plainBack(front) {
    const w = front.color.width, h = front.color.height, src = front.color.getContext('2d').getImageData(0, 0, w, h), m = front.mask.getContext('2d').getImageData(0, 0, w, h).data;
    const out = new ImageData(w, h), a = src.data, o = out.data, mid = new Float32Array(h), half = new Float32Array(h);
    for (let y = 0; y < h; y++) {
      let l = -1, r = 0; for (let x = 0; x < w; x++) if (m[(y * w + x) * 4] > 200) { if (l < 0) l = x; r = x; }
      if (l < 0) { l = w * 0.4; r = w * 0.6; } const t = Math.min(1, Math.max(0, (y / h - 0.16) / 0.16));
      mid[y] = (l + r) / 2; half[y] = Math.min((r - l) / 2 * (0.72 * (1 - t) + 0.3 * t), w * 0.17);
    }
    const soft = v => { const n = v.slice(), k = Math.round(h * 0.03); let sum = 0, c = 0; for (let y = -k; y < h; y++) { if (y + k < h) { sum += v[y + k]; c++; } if (y - k - 1 >= 0) { sum -= v[y - k - 1]; c--; } if (y >= 0) n[y] = sum / c; } return n; };
    const M = soft(soft(mid)), B = soft(soft(half));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const d = x - M[y], ad = Math.abs(d), b = B[y]; let sx = x, dim = 0.94;
      if (ad < b) { const e = b + (b - ad) * 0.32, L = Math.max(0, Math.min(w - 2, M[y] - e)) | 0, R = Math.max(0, Math.min(w - 2, M[y] + e)) | 0, q = Math.min(1, Math.max(0, 0.5 + d / (b * 0.5))), n = (y * w + x) * 4, p = (y * w + L) * 4, r = (y * w + R) * 4;
        for (let c = 0; c < 3; c++) o[n + c] = (a[p + c] * (1 - q) + a[r + c] * q) * dim; o[n + 3] = 255; continue; }
      const n = (y * w + x) * 4, p = (y * w + sx) * 4; for (let c = 0; c < 3; c++) o[n + c] = a[p + c] * dim; o[n + 3] = a[p + 3];
    }
    const c = canvas(w, h); c.getContext('2d').putImageData(out, 0, 0); return { color: c, mask: front.mask };
  }

  function shell(field, aspect, neck, side, depth) {
    const g = new THREE.PlaneGeometry(aspect, 1, SEG, SEG), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + (0.5 - neck) * aspect, p.getY(i) - 0.5, side * depth * aspect * field.sample(uv.getX(i), 1 - uv.getY(i)));
    if (side < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } }
    g.computeVertexNormals(); return g;
  }

  /* Light and dark in the photo become surface relief, so seams and quilting catch the moving light. */
  function relief(color) {
    const k = 512 / color.height, c = canvas(Math.round(color.width * k), 512), x = c.getContext('2d');
    x.filter = 'grayscale(1) contrast(1.5) blur(1.2px)'; x.drawImage(color, 0, 0, c.width, 512);
    return new THREE.CanvasTexture(c);
  }

  function material(img, u, aniso, product, bump) {
    const map = new THREE.CanvasTexture(img.color), alphaMap = new THREE.CanvasTexture(img.mask); map.encoding = THREE.sRGBEncoding; map.anisotropy = aniso;
    const m = new THREE.MeshStandardMaterial({ map, alphaMap, bumpMap: relief(img.color), bumpScale: bump, roughness: 0.72 - 0.42 * (product.gloss || 0.3), metalness: 0, alphaTest: 0.4, alphaToCoverage: true });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u);
      s.vertexShader = `uniform float uSway,uTwist,uTime,uPush,uWave,uAge; uniform vec2 uHit;
        /* Cloth under the cursor: a soft dent that follows it, and a ring that travels out from a touch. */
        float cloth(vec2 p){ float r=distance(p,uHit); return -.05*uPush*exp(-r*r*34.)+uWave*.017*sin(r*36.-uAge*13.)*exp(-r*3.2)*smoothstep(0.,.12,uAge*.75-r+.12); }
        ` + s.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        float c0=cloth(position.xy); vec2 cg=vec2(cloth(position.xy+vec2(.01,0.))-c0,cloth(position.xy+vec2(0.,.01))-c0)*100.;
        objectNormal=normalize(objectNormal+vec3(-cg*sign(objectNormal.z),0.)*.9);`).replace('#include <begin_vertex>', `#include <begin_vertex>
        float t=clamp(-position.y,0.,1.),a=uTwist*t*t;
        transformed.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*transformed.xz;
        transformed.x+=uSway*t*t; transformed.z+=c0;
        transformed.z+=sin(t*6.+uTime*1.6+position.x*3.)*.006*t;`);
      s.fragmentShader = 'uniform vec3 uWall;uniform float uFade;\n' + s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n gl_FragColor.rgb=mix(gl_FragColor.rgb,uWall,uFade);');
    };
    return m;
  }

  function shadow(photo) {
    const c = canvas(128, 128), x = c.getContext('2d'); x.filter = 'blur(7px)'; x.drawImage(photo, 18, 18, 92, 92);
    x.filter = 'none'; x.globalCompositeOperation = 'source-in'; x.fillStyle = '#10131a'; x.fillRect(0, 0, 128, 128);
    return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: 0.2 });
  }

  function hanger() {
    const v = (x, y) => new THREE.Vector3(x, y, 0), pts = [v(0, -0.14), v(0, -0.02)];
    for (let k = 0; k <= 14; k++) { const a = -Math.PI / 2 + k / 14 * Math.PI * 1.45; pts.push(v(Math.cos(a) * 0.036, 0.062 + Math.sin(a) * 0.036)); }
    return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.0065, 8), new THREE.MeshStandardMaterial({ color: '#8b929c', roughness: 0.3, metalness: 0.35 }));
  }

  async function create(product, aniso) {
    const photo = crop(await loadImage(product.photo)), field = inflate(photo), aspect = photo.width / photo.height;
    const front = bleed(photo), back = product.back ? bleed(crop(await loadImage(product.back))) : plainBack(front);
    const u = { uSway: { value: 0 }, uTwist: { value: 0 }, uTime: { value: 0 }, uFade: { value: 0 }, uHit: { value: new THREE.Vector2(0, -0.4) }, uPush: { value: 0 }, uWave: { value: 0 }, uAge: { value: 0 }, uWall: { value: new THREE.Color() } };
    const root = new THREE.Group(), spin = new THREE.Group(), body = new THREE.Group();
    body.add(new THREE.Mesh(shell(field, aspect, field.neck, 1, product.depth || 0.13), material(front, u, aniso, product, 2.4)), new THREE.Mesh(shell(field, aspect, field.neck, -1, product.depth || 0.13), material(back, u, aniso, product, 1.8)));
    if (product.back) body.children[1].geometry.attributes.uv.array.forEach((_, i, a) => { if (i % 2 == 0) a[i] = 1 - a[i]; });
    const hook = hanger(); spin.add(body, hook); root.add(spin);
    const shade = new THREE.Mesh(new THREE.PlaneGeometry(aspect * 1.39, 1.39), shadow(photo));
    return { product, photo, aspect, u, root, spin, hook, shade, lead: (0.5 - field.neck) * aspect };
  }
  return { create };
})();
