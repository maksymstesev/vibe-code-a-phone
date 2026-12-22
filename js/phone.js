// Builds the keys and reports presses. Mouse and touch only: there are no keyboard
// listeners, and keys cannot take focus, so Enter or Space can never press one.
window.VCP = window.VCP || {};

VCP.createPhone = ({ navrow, keypad, onPress, onRelease }) => {
  const MIN_DOWN_MS = 110; // a quick tap still shows the key going down
  const pad = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

  // Fits a command on a key: one line if it is short, else two lines split where they are
  // most even. If that is still too wide, the letters get smaller. Widths are in ems.
  const ONE_LINE = 4.5;
  const ROOM = 5;
  const pen = document.createElement('canvas').getContext('2d');
  const fitLabel = (el, str) => {
    pen.font = `600 100px ${getComputedStyle(el).fontFamily}`;
    const wide = (part) => pen.measureText(part).width / 100;
    let lines = [str];
    if (wide(str) > ONE_LINE && str.includes(' ')) {
      const words = str.split(' ');
      const splits = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')]);
      const widest = (pair) => Math.max(...pair.map(wide));
      lines = splits.reduce((a, b) => (widest(b) < widest(a) ? b : a));
    }
    el.replaceChildren(...lines.flatMap((line, i) => (i ? [document.createElement('br'), line] : [line])));
    el.style.setProperty('--fit', Math.min(1, ROOM / Math.max(...lines.map(wide))).toFixed(3));
  };

  const makeKey = (id, className, html) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.tabIndex = -1;
    el.className = 'key ' + className;
    el.dataset.key = id;
    el.innerHTML = `<span class="cap">${html}</span>`;

    let downAt = 0;
    let timer = 0;
    let held = false;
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
      held = true;
      onPress(id);
    });
    for (const type of ['pointerup', 'pointercancel', 'pointerleave']) {
      el.addEventListener(type, () => {
        if (!held) return;
        held = false;
        release();
        onRelease(id, type === 'pointerup'); // false: the finger slid off the key
      });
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
    keypad.append(makeKey(id, 'num ' + side, `<b>${id}</b><small></small>`));
  });

  // Writes the commands in the current language, and again once the letters have loaded.
  const label = () => {
    const { keys } = VCP.text;
    const write = () => {
      for (const el of document.querySelectorAll('.key')) {
        const id = el.dataset.key;
        el.setAttribute('aria-label', /^[a-z]/.test(id) ? keys[id] : `${id}: ${keys[id]}`);
        const small = el.querySelector('small');
        if (small) fitLabel(small, keys[id]);
      }
    };
    write();
    document.fonts.ready.then(() => keys === VCP.text.keys && write());
  };

  return { label };
};
