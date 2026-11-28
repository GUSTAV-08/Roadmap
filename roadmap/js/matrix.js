// Один canvas на все AITU-слайды; анимация идёт только пока такой слайд активен.
const CHARS = '01アイウエオカキク';
const FONT_SIZE = 14;

export function createMatrix(canvas) {
  const ctx = canvas.getContext('2d');
  let drops = [];
  let timer = null;

  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    drops = Array(Math.floor(canvas.width / FONT_SIZE)).fill(1);
  }

  function tick() {
    // След тает в прозрачность, поэтому цвет фона слайда не нужно знать
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,0.07)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#fff';
    ctx.font = FONT_SIZE + 'px JetBrains Mono, monospace';
    drops.forEach((y, i) => {
      ctx.fillText(CHARS[Math.floor(Math.random() * CHARS.length)], i * FONT_SIZE, y * FONT_SIZE);
      drops[i] = y * FONT_SIZE > canvas.height && Math.random() > 0.975 ? 0 : y + 1;
    });
  }

  window.addEventListener('resize', resize);
  resize();

  return {
    start() { if (!timer) timer = setInterval(tick, 70); },
    stop() { clearInterval(timer); timer = null; },
  };
}
