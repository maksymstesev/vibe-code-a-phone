// Builds the keys and reports presses. Mouse and touch only: there are no keyboard
// listeners, and keys cannot take focus, so Enter or Space can never press one.
window.VCP = window.VCP || {};

VCP.createPhone = ({ navrow, keypad, onPress }) => {
  const MIN_DOWN_MS = 110; // a quick tap still shows the key going down
  const { keys } = VCP.text;

  const pad = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

  // Longer commands go on two lines, split at the space nearest the middle.
  const twoLines = (str) => {
    const capitals = str.replace(/[^A-Z]/g, '').length; // capitals are wider
    if (str.length + capitals / 3 <= 9) return str;
    const spaces = [...str].flatMap((ch, i) => (ch === ' ' ? [i] : []));
    if (!spaces.length) return str;
    const mid = (str.length - 1) / 2;
    const at = spaces.reduce((a, b) => (Math.abs(b - mid) <= Math.abs(a - mid) ? b : a));
    return str.slice(0, at) + '<br>' + str.slice(at + 1);
  };

  const makeKey = (id, className, html) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.tabIndex = -1;
    el.className = 'key ' + className;
    el.dataset.key = id;
    el.setAttribute('aria-label', /^[a-z]/.test(id) ? keys[id] : `${id}: ${keys[id]}`);
    el.innerHTML = `<span class="cap">${html}</span>`;

    let downAt = 0;
    let timer = 0;
    const release = () => {
      const left = MIN_DOWN_MS - (performance.now() - downAt);
      clearTimeout(timer);
      timer = setTimeout(() => el.classList.remove('down'), Math.max(0, left));
    };
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault(); // no focus, no text selection
      clearTimeout(timer);
      downAt = performance.now();
      el.classList.add('down');
      onPress(id);
    });
    for (const type of ['pointerup', 'pointercancel', 'pointerleave']) {
      el.addEventListener(type, () => el.classList.contains('down') && release());
    }
    el.addEventListener('contextmenu', (e) => e.preventDefault());
    return el;
  };

  const arrow = (d) => `<svg viewBox="0 0 24 12" aria-hidden="true"><path d="${d}"/></svg>`;
  const rocker = document.createElement('div');
  rocker.className = 'rocker';
  rocker.append(
    makeKey('up', 'up', arrow('M4 10 L12 3 L20 10')),
    makeKey('down', 'dn', arrow('M4 2 L12 9 L20 2'))
  );
  navrow.append(makeKey('c', 'clear', '<b>C</b>'), makeKey('navi', 'navi', '<i></i>'), rocker);

  pad.forEach((id, i) => {
    const side = ['left', 'mid', 'right'][i % 3];
    keypad.append(makeKey(id, 'num ' + side, `<b>${id}</b><small>${twoLines(keys[id])}</small>`));
  });
};
