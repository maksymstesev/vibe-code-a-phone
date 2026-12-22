// The volume button beside the language button. Hovering or clicking opens a vertical slider.
// It is not an <input type="range">, because that would react to the computer keyboard.
window.VCP = window.VCP || {};

VCP.createVolume = ({ root, sound }) => {
  const button = root.querySelector('.speaker');
  const panel = root.querySelector('.slider');
  const track = root.querySelector('.track');
  let pinned = false; // opened by a click, so leaving with the mouse keeps it open
  let dragging = false;
  let closing = 0;

  const show = (open) => {
    clearTimeout(closing);
    panel.hidden = !open;
    if (!open) pinned = false;
    button.setAttribute('aria-expanded', open);
  };
  const refresh = () => {
    const { volume } = VCP.text.page;
    const level = sound.muted ? 0 : Math.round(sound.volume * 100);
    button.setAttribute('aria-label', volume);
    button.title = volume;
    track.setAttribute('aria-label', volume);
    track.setAttribute('aria-valuenow', level);
    track.style.setProperty('--level', level + '%');
    root.dataset.level = level === 0 ? 'off' : level < 50 ? 'low' : 'high';
  };
  const move = (e) => {
    const box = track.getBoundingClientRect();
    sound.setVolume(Math.min(1, Math.max(0, (box.bottom - e.clientY) / box.height)));
  };

  root.addEventListener('mousedown', (e) => e.preventDefault()); // no focus, so no keyboard
  root.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && show(true));
  root.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse' || pinned || dragging) return;
    closing = setTimeout(() => show(false), 300);
  });
  button.addEventListener('click', () => {
    if (pinned) return show(false);
    show(true);
    pinned = true;
  });
  panel.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    dragging = true;
    clearTimeout(closing);
    panel.setPointerCapture(e.pointerId);
    move(e);
  });
  panel.addEventListener('pointermove', (e) => dragging && move(e));
  const drop = (e) => {
    if (!dragging) return;
    dragging = false;
    sound.key('5'); // lets the player hear the new level
    // On a touch screen the slider covers a key, so it does not stay open for long.
    if (e.pointerType !== 'mouse') closing = setTimeout(() => show(false), 2000);
    else if (!pinned && !root.matches(':hover')) show(false);
  };
  panel.addEventListener('pointerup', drop);
  panel.addEventListener('pointercancel', drop);
  document.addEventListener('pointerdown', (e) => !root.contains(e.target) && show(false));
  sound.onChange = refresh;
  refresh();
  return { refresh };
};
