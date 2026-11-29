const trigger = document.querySelector('#motion');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let effect;
function stop() {
  effect?.destroy();
  effect = null;
  document.body.classList.remove('moving');
  trigger.setAttribute('aria-pressed', 'false');
  trigger.textContent = 'Activar movimiento';
}
trigger.addEventListener('click', () => {
  if (trigger.getAttribute('aria-pressed') === 'true') return stop();
  if (reduceMotion.matches) return;
  try {
    effect = window.VANTA?.WAVES({el: '#waves-preview', color: 0x245866,
      shininess: 18, waveHeight: 8, waveSpeed: .35, zoom: 1, touchControls: false});
  } catch { effect = null; }
  document.body.classList.add('moving');
  trigger.setAttribute('aria-pressed', 'true');
  trigger.textContent = 'Detener movimiento';
});
function respectPreference() {
  if (reduceMotion.matches) stop();
  trigger.hidden = reduceMotion.matches;
}
reduceMotion.addEventListener('change', respectPreference);
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
respectPreference();
