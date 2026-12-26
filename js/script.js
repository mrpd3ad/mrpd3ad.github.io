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
if (audio.error || audio.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) onMissing();
else play();
