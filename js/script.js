const audio = document.getElementById('music');
const button = document.getElementById('toggle');
const statusText = document.getElementById('status');
const events = ['pointerup', 'keydown', 'touchend'];
let userPaused = false;
let missing = false;
audio.volume = 0.4;

function render() {
  const playing = !audio.paused && !missing;
  document.body.classList.toggle('playing', playing);
  button.setAttribute('aria-label', playing ? 'Pausar música' : 'Reproducir música');
  button.disabled = missing;
  statusText.textContent = missing ? 'Música no disponible'
    : playing ? 'Música sonando' : 'Música en pausa';
}
function stopWaiting() {
  events.forEach((e) => document.removeEventListener(e, firstInteraction));
}
function play() {
  return audio.play().then(stopWaiting).catch(() => {}).finally(render);
}
function firstInteraction(e) {
  // El botón tiene su propio control.
  if (!userPaused && !button.contains(e.target)) play();
}
function onMissing() { missing = true; stopWaiting(); render(); }

button.addEventListener('click', () => {
  userPaused = !audio.paused;
  if (userPaused) { audio.pause(); stopWaiting(); } else play();
});
audio.addEventListener('play', render);
audio.addEventListener('pause', render);
audio.addEventListener('error', onMissing);
events.forEach((e) => document.addEventListener(e, firstInteraction));
if (audio.error) onMissing();
else play();


// Emojis de Discord: {nombre:ID} (fijo) o {a:nombre:ID} (animado).
document.querySelectorAll('.bio, .info strong, .info small').forEach((el) => {
  if (!/\{(a:)?\w+:\d{17,20}\}/.test(el.textContent)) return;
  const parts = el.textContent.split(/\{(a:)?(\w+):(\d{17,20})\}/);
  el.textContent = parts[0];
  for (let i = 1; i < parts.length; i += 4) {
    const img = document.createElement('img');
    img.className = 'emoji';
    img.alt = `:${parts[i + 1]}:`;
    img.src = `https://cdn.discordapp.com/emojis/${parts[i + 2]}.${parts[i] ? 'gif' : 'png'}`;
    el.append(img, parts[i + 3]);
  }
});

// Pantalla "toca para ver": al tocarla se abre el perfil y suena la música.
const gate = document.getElementById('gate');
const card = document.querySelector('.card');
card.inert = true;
gate.addEventListener('click', () => {
  gate.classList.add('gone');
  card.inert = false;
  userPaused = false;
  if (!missing) { audio.currentTime = 0; play(); }
});

// Control de volumen (en iPhone/iPad manda el volumen del dispositivo).
document.getElementById('volume').addEventListener('input', (e) => {
  audio.volume = e.target.value / 100;
});

// Contador de vistas. En pruebas locales solo lee, sin sumar.
const isSite = /(^|\.)inotdrako\.xyz$/.test(location.hostname);
fetch(`https://abacus.jasoncameron.dev/${isSite ? 'hit' : 'get'}/inotdrako.xyz/visitas`)
  .then((r) => (r.ok ? r.json() : Promise.reject()))
  .then((d) => {
    const el = document.getElementById('views');
    el.textContent = `👁 ${d.value.toLocaleString('es')} vistas`;
    el.hidden = false;
  })
  .catch(() => {});

// Rayos de fondo: siempre visibles, tenues y sin destellos.
(() => {
  const canvas = document.getElementById('rayos');
  const ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Cada rayo pasa suavemente de una forma a otra.
  const shape = () => Array.from({ length: 16 }, () => Math.random() - 0.5);
  const bolts = [0.05, 0.16, 0.84, 0.95].map((x) => ({ x, from: shape(), to: shape() }));
  const PERIOD = 4000;
  let start = performance.now();
  const draw = (now) => {
    let t = (now - start) / PERIOD;
    if (t >= 1) {
      bolts.forEach((b) => { b.from = b.to; b.to = shape(); });
      start = now;
      t = 0;
    }
    const ease = t * t * (3 - 2 * t);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#9dbcff';
    ctx.shadowColor = '#3d6bff';
    ctx.shadowBlur = 16;
    ctx.lineWidth = 1.8;
    bolts.forEach((b) => {
      ctx.beginPath();
      b.from.forEach((v, i) => {
        const x = b.x * canvas.width + (v + (b.to[i] - v) * ease) * 55;
        const y = (i / 15) * canvas.height;
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      });
      ctx.stroke();
    });
    if (!still) requestAnimationFrame(draw);
  };
  const resize = () => {
    canvas.width = innerWidth;
    canvas.height = innerHeight;
    if (still) draw(performance.now());
  };
  addEventListener('resize', resize);
  resize();
  if (!still) requestAnimationFrame(draw);
})();
