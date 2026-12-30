/* APP: state, product panel, label, bag, links and input. */
(async () => {
  const $ = i => document.getElementById(i), S = window.STORE, money = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: S.currency, maximumFractionDigits: 0 }).format(n);
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';'), by = id => list.findIndex(p => p.id == id);
  let list = S.products, at = 0, open = false, size = null, scene, bag = [];
  try { bag = JSON.parse(localStorage.getItem('rail-bag') || '[]').filter(l => S.products.some(p => p.id == l.id) && l.qty > 0); } catch {}
  $('brand').textContent = S.name; countBag();

  /* --- load --- */
  try { scene = new RailScene($('gl')); } catch { return plain('Your browser has 3D switched off, so here are the jackets as photos.'); }
  let done = 0;
  const made = await Promise.all(list.map(p => Garment.create(p, scene.aniso).catch(e => (console.error(e), null)).finally(() => $('load').textContent = `Hanging jackets, ${++done} of ${list.length}`)));
  const good = made.filter(Boolean); list = good.map(g => g.product);
  if (!good.length) return plain('The photos could not be read for 3D, so here they are flat. Check the photo links in js/products.js.');
  $('load').remove(); at = 0; scene.at = at; good.forEach(g => scene.add(g));
  const pics = Object.fromEntries(good.map(g => { const c = document.createElement('canvas'); c.width = 120; c.height = Math.round(120 / g.aspect); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(g.photo, 0, 0, 120, c.height); return [g.product.id, c.toDataURL()]; }));
  $('list').innerHTML = list.map((p, i) => `<button data-i="${i}">${esc(p.name)}, ${money(p.price)}</button>`).join('');
  document.body.classList.add('ready'); fromHash(); if (!open) paint(true); const tour = startTour();

  /* --- state --- */
  function go(i, o = open) { i = (i + list.length) % list.length; if (i == at && o == open) return; const changed = i != at; at = i; if (o != open || changed) size = null; open = o; paint(changed); }
  function paint(changed) {
    const p = list[at]; document.body.classList.toggle('open', open);
    scene.set(at, open);
    $('count').textContent = `${at + 1} / ${list.length}`; $('name').textContent = p.name;
    if (changed && !scene.calm) for (const e of [$('name'), $('pn')]) e.animate([{ transform: 'translateY(105%)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.16,1,.3,1)' });
    $('price').textContent = money(p.price); $('sub').textContent = p.line; $('pn').textContent = p.name; $('pl').textContent = p.line; $('pp').textContent = money(p.price);
    $('sizes').innerHTML = S.sizes.map(s => `<button data-s="${s}" aria-pressed="${s == size}" ${p.soldOut.includes(s) ? 'disabled aria-label="' + s + ', sold out"' : ''}>${s}</button>`).join('');
    $('add').textContent = size ? `Add size ${size} to bag` : 'Choose a size';
    for (const row of [$('list'), $('thumbs')]) [...row.children].forEach((b, i) => b.setAttribute('aria-current', i == at));
    const h = open ? '#' + p.id : ' '; if ((location.hash || ' ') != h) try { history.replaceState(null, '', open ? h : location.pathname + location.search); } catch {}
  }
  function fromHash() { const i = by(location.hash.slice(1)); if (i >= 0) { at = -1; go(i, true); } else if (open) go(at, false); }
  addEventListener('hashchange', fromHash);
  function startTour() { if (scene.calm || open) return { stop() {} }; let n = 0; const t = setInterval(() => { go(at + 1, false); if (++n >= list.length) clearInterval(t); }, 1900); return { stop: () => clearInterval(t) }; }

  /* --- pointer --- */
  const st = $('stage'); let dn = null, lock = 0, near = -1;
  const pos = e => { const r = st.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, ui = e => e.target.closest('.ui');
  st.addEventListener('pointermove', e => {
    const [x, y] = pos(e); scene.tilt = e.pointerType == 'mouse' ? x / st.clientWidth * 2 - 1 : 0;
    const over = scene.point(x, y, !ui(e) && (e.pointerType == 'mouse' || !!dn));
    if (open && !dn && e.pointerType == 'mouse') { const i = over || ui(e) || y > st.clientHeight * 0.6 ? -1 : scene.nearest(x); if (i != near) { near = i; if (i >= 0 && i != at) scene.nudge(i, e.movementX < 0 ? -1 : 1); } }
    if (dn) { const dx = e.clientX - dn.x; if (Math.abs(dx) > 7) dn.moved = true; dn.v = (e.clientX - dn.lx) / Math.max(1, e.timeStamp - dn.lt) * 1000; dn.lx = e.clientX; dn.lt = e.timeStamp; if (dn.turn) { if (dn.moved) { if (!dn.held) { dn.held = true; dn.x = e.clientX; dn.y = e.clientY; scene.grab(); spun(); } scene.drag(e.clientX - dn.x, e.clientY - dn.y, dn.v); } return; } }
    if (open || ui(e) || e.timeStamp < lock || (e.pointerType != 'mouse' && !dn)) return;
    if (e.pointerType == 'mouse') { tour.stop(); if (y > st.clientHeight * 0.74) return; }
    const i = scene.nearest(x); if (i != at) { lock = e.timeStamp + 240; go(i, false); }
  });
  st.addEventListener('pointerdown', e => { tour.stop(); if (ui(e)) return; dn = { x: e.clientX, lx: e.clientX, lt: e.timeStamp, v: 0, turn: open }; { const [x, y] = pos(e); if (scene.point(x, y, true)) { dn.turn = true; if (e.pointerType == 'mouse') scene.press(); } } try { st.setPointerCapture(e.pointerId); } catch {} });
  const up = e => { if (!dn) return; const d = dn; dn = null; if (e.pointerType != 'mouse') scene.point(0, 0, false); if (e.timeStamp - d.lt > 60) d.v = 0; if (d.held) return scene.release(e.type == 'pointercancel' ? 0 : d.v); if (d.moved) return; if (e.type == 'pointercancel') return; const [x, y] = pos(e); if (y > st.clientHeight * 0.86) return; const i = scene.nearest(x); if (open && i == at) scene.spin(); else go(i, true); };
  st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  st.addEventListener('pointerleave', () => { scene.point(0, 0, false); scene.tilt = 0; near = -1; });
  $('list').onclick = e => { if (e.target.dataset.i) { tour.stop(); go(+e.target.dataset.i, true); } };
  $('view').onclick = () => { tour.stop(); go(at, true); }; $('back').onclick = () => go(at, false);
  $('prev').onclick = () => go(at - 1); $('next').onclick = () => go(at + 1); $('turn').onclick = () => scene.spin();
  addEventListener('keydown', e => { if (document.querySelector('dialog[open]')) return; tour.stop(); if (e.key == 'ArrowRight') go(at + 1); if (e.key == 'ArrowLeft') go(at - 1); if (e.key == 'Escape' && open) go(at, false); });

  /* --- phone: jacket photos to switch, and a one-time hint --- */
  $('thumbs').innerHTML = list.map((p, i) => `<button data-i="${i}" aria-label="Show ${esc(p.name)}"><img src="${pics[p.id]}" alt=""></button>`).join('');
  $('thumbs').onclick = e => { const b = e.target.closest('button'); if (b) { tour.stop(); go(+b.dataset.i, false); } };
  function spun() { document.body.classList.add('spun'); try { localStorage.setItem('rail-spun', '1'); } catch {} }
  try { if (localStorage.getItem('rail-spun')) document.body.classList.add('spun'); } catch {}
  paint();

  /* --- label: grows out of the small tag --- */
  $('tag').onclick = () => {
    const p = list[at], a = $('tag').getBoundingClientRect(), L = $('label');
    $('lb').innerHTML = `<h2>${esc(p.name)}</h2>` + [['Material', p.material], ['Fit', p.fit], ['Care', S.care]].map(x => `<h3>${x[0]}</h3><p>${esc(x[1])}</p>`).join('');
    L.showModal(); const b = L.getBoundingClientRect();
    if (!scene.calm) L.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height}) rotate(-7deg)` }, { transform: 'rotate(3deg)', offset: 0.55 }, { transform: 'rotate(-1.4deg)', offset: 0.78 }, { transform: 'none' }], { duration: 850, easing: 'cubic-bezier(.2,.8,.3,1)' });
  };
  $('lc').onclick = () => $('label').close();

  /* --- bag --- */
  function countBag() { $('n').textContent = bag.reduce((a, l) => a + l.qty, 0); }
  function saveBag() { try { localStorage.setItem('rail-bag', JSON.stringify(bag)); } catch {} countBag(); }
  function drawBag() {
    const rows = bag.map((l, k) => ({ l, k, p: S.products.find(p => p.id == l.id) }));
    $('rows').innerHTML = rows.length ? rows.map(({ l, k, p }) => `<li><img src="${pics[p.id] || ''}" alt=""><div><b>${esc(p.name)}</b><br>Size ${esc(l.size)}<br>${money(p.price * l.qty)}</div><div class="q"><button data-k="${k}" data-d="-1" aria-label="Remove one ${esc(p.name)}">−</button><span>${l.qty}</span><button data-k="${k}" data-d="1" aria-label="Add one ${esc(p.name)}">+</button></div></li>`).join('') : '<li class="none">Your bag is empty. Pick a jacket from the rail.</li>';
    $('sum').textContent = money(rows.reduce((a, r) => a + r.p.price * r.l.qty, 0)); $('pay').disabled = !rows.length; $('msg').textContent = '';
  }
  const showBag = () => { drawBag(); if (!$('bag').open) $('bag').showModal(); };
  $('bagb').onclick = showBag; $('bc').onclick = () => $('bag').close();
  $('rows').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const l = bag[b.dataset.k]; l.qty += +b.dataset.d; if (l.qty < 1) bag.splice(b.dataset.k, 1); saveBag(); drawBag(); };
  $('sizes').onclick = e => { if (e.target.dataset.s) { size = e.target.dataset.s; paint(); $('sizes').querySelector('[aria-pressed=true]')?.focus(); } };
  $('add').onclick = () => { if (!size) { $('sizes').querySelector('button:not(:disabled)').focus(); if (!scene.calm) $('sizes').animate({ translate: ['0', '-8px', '7px', '-4px', '0'] }, 380); return; } const p = list[at], l = bag.find(b => b.id == p.id && b.size == size); l ? l.qty++ : bag.push({ id: p.id, size, qty: 1 }); saveBag(); scene.spin(); setTimeout(showBag, scene.calm ? 0 : 650); };
  $('pay').onclick = () => S.onCheckout ? S.onCheckout(bag.map(l => ({ ...l }))) : ($('msg').textContent = 'Checkout is not connected yet. Set onCheckout in js/products.js.');
  document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { const r = d.getBoundingClientRect(); if (e.target == d && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) d.close(); }));

  function plain(msg) { $('load')?.remove(); document.body.classList.add('plain'); $('flat').innerHTML = `<p>${msg}</p>` + S.products.map(p => `<figure><img src="${esc(p.photo)}" alt="${esc(p.line)}"><figcaption><b>${esc(p.name)}</b><br>${money(p.price)}</figcaption></figure>`).join(''); }
})();
