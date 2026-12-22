import { createEngine } from '../../../src/hall/engine';
import { JOURNEY_LENGTH, STOPS, fractionOf, stopAt } from '../../../src/hall/scenes';

const $ = s => document.querySelector(s);
const root = document.documentElement;
const canvas = $('#gl');
const dialog = $('dialog');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const source = id => $(`#text [data-id="${id}"]`);
const span = () => Math.max(1, root.scrollHeight - innerHeight);
const stopY = i => fractionOf(i) * span();

const start = () => {
  root.classList.add('hall');
  document.body.style.height = `${JOURNEY_LENGTH * 92}vh`;
  const engine = createEngine(canvas, { calm });
  if (!engine) {
    root.classList.remove('hall');
    document.body.style.height = '';
    return;
  }

  let shown = -1;
  let opened = false;
  const captions = STOPS.map((s, i) => {
    const el = document.createElement('section');
    el.className = ['cap', s.side > 0 && 'r', s.side === 0 && 'mid', s.line && 'line', s.lit && 'lt'].filter(Boolean).join(' ');
    const src = source(s.id);
    if (s.line) el.innerHTML = `<h2>${s.line}</h2>`;
    else if (s.id === 'intro') el.innerHTML = `<h1>${src.querySelector('h1').innerHTML}</h1><p>${src.querySelector('p').innerHTML}</p><p>You carry the only light. Scroll to go in.</p>`;
    else if (s.project) {
      el.innerHTML = `<h2>${src.querySelector('h2').innerHTML}</h2><p>${src.querySelector('.s').innerHTML}</p><button type="button" class="act">Open it</button>`;
      el.querySelector('button').onclick = () => openIt(i);
    } else el.innerHTML = src.innerHTML;
    $('#caps').append(el);
    return el;
  });

  const openIt = i => {
    const src = source(STOPS[i].id);
    opened = true;
    dialog.firstElementChild.innerHTML = `<h2 id="dt">${src.querySelector('h2').innerHTML}</h2>${src.querySelector('.more').innerHTML}<button type="button" class="act">Back to the hall</button>`;
    dialog.querySelector('button').onclick = () => dialog.close();
    engine.enter(false);
    dialog.showModal();
    dialog.scrollTop = 0;
  };
  dialog.addEventListener('close', () => {
    opened = false;
    engine.leave();
  });
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX > r.right || e.clientY < r.top) dialog.close();
  });

  const scene = {
    type: 'journey',
    at: () => stopAt(scrollY / span()),
    onFrame: ({ stop, lit, gaze }) => {
      if (gaze) captions[STOPS.findIndex(s => s.id === 'eye')].style.translate = `${gaze[0] * innerHeight / 2}px ${-gaze[1] * innerHeight / 2}px`;
      if (stop !== shown) {
        captions[shown]?.classList.remove('on');
        captions[stop]?.classList.add('on');
        shown = stop;
      }
      root.classList.toggle('lit', !!lit);
    },
  };
  const hall = on => {
    root.classList.toggle('hall', on);
    $('#back').hidden = on;
    document.body.style.height = on ? `${JOURNEY_LENGTH * 92}vh` : '';
    if (!on) root.classList.remove('lit');
    engine.show(on ? scene : null);
  };
  engine.onFail = () => {
    hall(false);
    $('#back').hidden = true;
  };
  hall(true);

  canvas.addEventListener('click', e => engine.onGlass(e.clientX, e.clientY) && openIt(Math.round(engine.u)));
  addEventListener('pointermove', e => {
    canvas.style.cursor = !opened && e.target === canvas && engine.onGlass(e.clientX, e.clientY) ? 'pointer' : '';
  }, { passive: true });

  const jump = i => {
    if (Math.abs(i - engine.u) > 1.6) engine.jump();
    scrollTo(0, stopY(i));
  };
  let kept = 0;
  $('#toEnd').onclick = () => jump(STOPS.length - 1);
  $('#asText').onclick = () => {
    kept = Math.round(engine.u);
    hall(false);
    scrollTo(0, 0);
    $('#back').focus();
  };
  $('#back').onclick = () => {
    hall(true);
    scrollTo(0, stopY(kept));
    engine.show(scene);
    $('#asText').focus();
  };
  addEventListener('keydown', e => {
    if (!root.classList.contains('hall') || opened || e.altKey || e.ctrlKey || e.metaKey) return;
    const step = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = Math.round(stopAt(scrollY / span())) + step;
    scrollTo(0, stopY(Math.min(STOPS.length - 1, Math.max(0, next))));
  });
  window.__hall = { engine, to: v => scrollTo(0, fractionOf(v) * span()) };
};
start();
