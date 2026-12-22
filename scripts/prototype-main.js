// The landing journey on its own, for journeys/350ms/index.html (built by scripts/prototype.mjs).
import { createGap } from '../src/gap/gap.js';
import * as P from '../src/gap/places.js';
import { spokenTime } from '../src/gap/time.js';

const $ = s => document.querySelector(s), root = document.documentElement;
for (const b of document.querySelectorAll('[data-d]')) b.onclick = () => document.getElementById(b.dataset.d).showModal();
for (const d of document.querySelectorAll('dialog'))
  d.onclick = e => {
    if (e.target === d || e.target.matches('.go')) d.close();
  };

const clock = $('#clock b'), words = [...document.querySelectorAll('#ask span')];
root.style.setProperty('--len', `${(P.LENGTH + 1) * 100}vh`);
root.classList.add('gl');
const gap = /[?&]nogl/.test(location.search) ? null : createGap($('#c'), {
  words(on, { inside }) {
    for (const s of P.STOPS) $('#' + s).classList.toggle('on', s === on);
    $('#note').classList.toggle('on', on === 'ask');
    if (on === 'elapsed') $('#mins').textContent = spokenTime(inside);
  },
  clock(x) {
    const s = P.clockAt(x, innerWidth < innerHeight ? 2 : 4);
    if (clock.textContent !== s) clock.textContent = s;
  },
  lost: () => root.classList.remove('gl'),
});
if (!gap) root.classList.remove('gl');
else {
  history.scrollRestoration = 'manual';
  scrollTo(0, 0);
  gap.pauseWhen(() => !!document.querySelector('dialog[open]'));
  gap.landing();
  words.forEach((w, i) => setTimeout(() => w.classList.add('on'), gap.still ? 0 : 700 + [0, 480, 820, 1080][i]));
  const snd = $('#snd'), dr = $('#dr');
  snd.onclick = () => {
    const on = gap.toggleSound();
    snd.textContent = on ? 'Turn sound off' : 'Turn sound on';
    snd.setAttribute('aria-pressed', on);
  };
  dr.hidden = gap.still;
  dr.onclick = () => {
    gap.drifting = !gap.drifting;
    dr.textContent = gap.drifting ? 'Stop drifting' : 'Drift again';
  };
  $('#ct').onclick = () => gap.cut(P.STOPS.length - 1);
  for (const [s, n] of [['slm', 'Language model'], ['course', 'Course builder'], ['res', 'Reservoir'], ['me', 'Experience'], ['voice', 'Phone agent'], ['notes', 'Writing'], ['end', 'Contact']]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = n;
    b.onclick = () => gap.cut(P.STOPS.indexOf(s));
    $('#skip').append(b);
  }
  if (/[?&]debug/.test(location.search)) window.J = { gap, P };
}
