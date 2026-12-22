// The phone screen: a 96 x 64 one-colour bitmap painted on a canvas.
window.VCP = window.VCP || {};

VCP.createLcd = (canvas) => {
  const W = 96;
  const H = 64;
  const bits = new Uint8Array(W * H);
  const ctx = canvas.getContext('2d');
  const ink = getComputedStyle(canvas).getPropertyValue('--lcd-ink').trim() || '#1c2610';
  let scale = 0;

  const set = (x, y, on = 1) => {
    if (x >= 0 && y >= 0 && x < W && y < H) bits[y * W + x] = on;
  };

  const lcd = {
    W,
    H,
    set,
    clear: () => bits.fill(0),
    rect(x, y, w, h, on = 1) {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, on);
    },
    // rows: array of strings, "#" lit
    sprite(rows, x, y, on = 1) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) if (row[i] === '#') set(x + i, y + j, on);
      });
    },
    // align: 'left' | 'center' | 'right', measured from x
    text(str, x, y, { bold = false, size = 1, align = 'left', on = 1 } = {}) {
      const w = VCP.font.width(str, bold) * size;
      const x0 = align === 'center' ? Math.round(x - w / 2) : align === 'right' ? x - w : x;
      VCP.font.draw(str, (px, py) => lcd.rect(x0 + px * size, y + py * size, size, size, on), bold);
    },
    // Paints the bitmap. 
    flush() {
      if (!scale) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const [offset, color] of [[Math.max(1, Math.round(scale / 3)), 'rgba(28,38,16,.16)'], [0, ink]]) {
        ctx.fillStyle = color;
        for (let i = 0; i < bits.length; i++) {
          if (!bits[i]) continue;
          ctx.fillRect((i % W) * scale + offset, ((i / W) | 0) * scale + offset, scale, scale);
        }
      }
    },
  };

  const fit = () => {
    const box = canvas.parentElement;
    const pad = getComputedStyle(box);
    const width = box.clientWidth - 2 * parseFloat(pad.paddingLeft);
    const height = box.clientHeight - 2 * parseFloat(pad.paddingTop);
    const dpr = window.devicePixelRatio || 1;
    const ideal = Math.max(1, Math.min((width * dpr) / W, (height * dpr) / H));
    // Whole device pixels are sharpest. If that would leave the glass too empty,
    // draw one size larger and let the browser scale it down evenly.
    const whole = Math.floor(ideal);
    const exact = whole / ideal >= 0.93;
    const next = exact ? whole : Math.ceil(ideal) * 2;
    if (next !== scale) {
      scale = next;
      canvas.width = W * scale;
      canvas.height = H * scale;
    }
    const shown = (exact ? whole : ideal) / dpr;
    canvas.style.width = W * shown + 'px';
    canvas.style.height = H * shown + 'px';
    lcd.flush();
  };
  const resizeWatcher = new ResizeObserver(fit);
  resizeWatcher.observe(canvas.parentElement);
  fit();

  return lcd;
};
