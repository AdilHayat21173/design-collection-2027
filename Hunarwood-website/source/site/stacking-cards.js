import {heading, cards} from './stacking-cards.data.js';

// Builds the section in `root` and keeps it measured. Returns a function that removes every listener.
export function stackingCards(root, header) {
  const el = (tag, cls, text) => {const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e};
  const wrap = el('div', 'wrap'), title = el('h2', 'stack-title', heading), list = el('div', 'stack-list');
  title.id = 'stack-title'; root.setAttribute('aria-labelledby', title.id); list.style.setProperty('--n', cards.length);
  const items = cards.map((c, i) => {
    const card = el('article', 'stack-card'), text = el('div', 'stack-text'), num = el('span', 'stack-num', String(i + 1).padStart(2, '0')), media = el('div', 'stack-media'), img = el('img');
    card.style.setProperty('--i', i); card.style.background = c.bg; card.style.color = c.color;
    num.setAttribute('aria-hidden', 'true');
    img.loading = 'lazy'; img.decoding = 'async'; img.alt = c.alt; img.src = c.image;
    text.append(num, el('h3', '', c.title), el('p', '', c.description)); media.append(img); card.append(text, media); list.append(card);
    return card;
  });
  wrap.append(title, list); root.replaceChildren(wrap);

  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const measure = () => {
    const h = header ? header.offsetHeight : 0;
    list.style.setProperty('--header', h + 'px');
    const step = parseFloat(getComputedStyle(list).getPropertyValue('--step')) || 24;
    const fits = items.every((c, i) => h + i * step + c.offsetHeight <= innerHeight);
    list.classList.toggle('is-stacked', fits && !calm.matches);
  };
  const ro = new ResizeObserver(measure);
  if (header) ro.observe(header);
  items.forEach(c => ro.observe(c));
  addEventListener('resize', measure); calm.addEventListener('change', measure); measure();
  return () => {ro.disconnect(); removeEventListener('resize', measure); calm.removeEventListener('change', measure)};
}

const root = document.getElementById('stack');
if (root) stackingCards(root, document.querySelector('header.top'));
