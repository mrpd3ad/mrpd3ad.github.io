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

// Rayos de fondo. Se desactivan si el visitante pide menos movimiento.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const canvas = document.getElementById('rayos');
  const ctx = canvas.getContext('2d');
  const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
  addEventListener('resize', resize);
  resize();
  const bolt = (x, y, length, width) => {
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (const end = y + length; y < end;) {
      x += (Math.random() - 0.5) * 60;
      y += 15 + Math.random() * 30;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  };
  const strike = () => {
    const side = Math.random() < 0.5 ? 0 : 0.7;
    const x = canvas.width * (side + Math.random() * 0.3);
    canvas.style.transition = 'none';
    canvas.style.opacity = '1';
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#bcd4ff';
    ctx.shadowColor = '#3d6bff';
    ctx.shadowBlur = 18;
    bolt(x, 0, canvas.height * (0.5 + Math.random() * 0.5), 2.5);
    bolt(x, canvas.height * 0.2, canvas.height * 0.3, 1);
    setTimeout(() => {
      canvas.style.transition = 'opacity .5s';
      canvas.style.opacity = '0';
    }, 120);
    setTimeout(strike, 900 + Math.random() * 1800);
  };
  strike();
}
