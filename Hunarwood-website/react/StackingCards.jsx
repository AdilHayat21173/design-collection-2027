import {useEffect, useRef} from 'react';
import {heading, cards} from './stacking-cards.data.js';
import './stacking-cards.css';

// headerSelector: your fixed or sticky site header
export default function StackingCards({headerSelector = 'header'}) {
  const listRef = useRef(null);

  useEffect(() => {
    const list = listRef.current;
    const header = document.querySelector(headerSelector);
    const items = [...list.children];
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

    const measure = () => {
      const h = header ? header.offsetHeight : 0;
      list.style.setProperty('--header', `${h}px`);
      const step = parseFloat(getComputedStyle(list).getPropertyValue('--step')) || 24;
      const fits = items.every((c, i) => h + i * step + c.offsetHeight <= window.innerHeight);
      list.classList.toggle('is-stacked', fits && !calm.matches);
    };

    const ro = new ResizeObserver(measure);
    if (header) ro.observe(header);
    items.forEach((c) => ro.observe(c));
    window.addEventListener('resize', measure);
    calm.addEventListener('change', measure);
    measure();

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
      calm.removeEventListener('change', measure);
    };
  }, [headerSelector]);

  return (
    <section className="stack" aria-labelledby="stack-title">
      <div className="wrap">
        <h2 className="stack-title" id="stack-title">{heading}</h2>
        <div className="stack-list" ref={listRef} style={{'--n': cards.length}}>
          {cards.map((c, i) => (
            <article className="stack-card" key={c.title} style={{'--i': i, background: c.bg, color: c.color}}>
              <div className="stack-text">
                <span className="stack-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <h3>{c.title}</h3>
                <p>{c.description}</p>
              </div>
              <div className="stack-media">
                <img src={c.image} alt={c.alt} loading="lazy" decoding="async" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
