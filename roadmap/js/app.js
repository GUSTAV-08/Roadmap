import { createMatrix } from './matrix.js';

const deck = document.getElementById('deck');
const slides = [...document.querySelectorAll('.slide')];
const counter = document.getElementById('ctr');
const stepsEl = document.getElementById('steps');
const canvas = document.getElementById('matrix');
const matrix = createMatrix(canvas);
const total = slides.length;
let cur = -1;

// Ряд из 12 клавиш сверху: прогресс и переход на любой слайд
const steps = slides.map((slide, i) => {
  const b = document.createElement('button');
  b.className = 'step';
  b.type = 'button';
  b.setAttribute('aria-label', `Слайд ${i + 1}: ${slide.getAttribute('aria-label') ?? ''}`);
  b.addEventListener('click', () => show(i));
  stepsEl.append(b);
  return b;
});

function show(i) {
  i = (i + total) % total;
  if (i === cur) return;
  const prev = slides[cur];
  deck.dataset.dir = i < cur ? 'back' : 'fwd';
  if (prev) {
    prev.classList.remove('active');
    prev.classList.add('leaving'); // остаётся под «въезжающим» слайдом
    setTimeout(() => prev.classList.remove('leaving'), 650);
  }
  cur = i;
  const slide = slides[cur];
  slide.classList.remove('leaving');
  slide.classList.add('active');
  slide.scrollTop = 0;

  counter.textContent = `${String(cur + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  steps.forEach((b, k) => {
    b.classList.toggle('on', k === cur);
    b.classList.toggle('done', k < cur);
    b.toggleAttribute('aria-current', k === cur);
  });
  history.replaceState(null, '', `#${cur + 1}`); // обновили страницу — остались на том же слайде

  if (slide.hasAttribute('data-matrix')) {
    slide.prepend(canvas); // слайды непрозрачны, поэтому canvas живёт внутри активного
    matrix.start();
  } else {
    matrix.stop();
  }
}

const next = () => show(cur + 1);
const prev = () => show(cur - 1);

document.getElementById('btn-prev').addEventListener('click', prev);
document.getElementById('btn-next').addEventListener('click', next);

document.addEventListener('keydown', (e) => {
  const keys = {
    ArrowRight: next, PageDown: next,
    ArrowLeft: prev, PageUp: prev,
    Home: () => show(0), End: () => show(total - 1),
  };
  keys[e.key]?.();
});

// Свайп: игнорируем вертикальный скролл.
let sx = 0, sy = 0;
document.addEventListener('touchstart', (e) => {
  sx = e.changedTouches[0].screenX;
  sy = e.changedTouches[0].screenY;
});
document.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].screenX - sx;
  const dy = e.changedTouches[0].screenY - sy;
  if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) (dx < 0 ? next : prev)();
});

show((parseInt(location.hash.slice(1), 10) || 1) - 1);
