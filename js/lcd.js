// The phone screen. Everything is placed on a grid of 96 x 64 pixels, but each pixel is
// made of 2 x 2 dots, so accents, Chinese, Hindi and Arabic have enough detail to read.
window.VCP = window.VCP || {};

VCP.createLcd = (canvas) => {
  const W = 96;
  const H = 64;
  const DW = W * 2;
  const DH = H * 2;
  const dots = new Uint8Array(DW * DH);
  const ctx = canvas.getContext('2d');
  const ink = getComputedStyle(canvas).getPropertyValue('--lcd-ink').trim() || '#1c2610';
  let scale = 0;

  const dot = (x, y, on = 1) => {
    if (x >= 0 && y >= 0 && x < DW && y < DH) dots[y * DW + x] = on;
  };
  const set = (x, y, on = 1) => {
    dot(x * 2, y * 2, on);
    dot(x * 2 + 1, y * 2, on);
    dot(x * 2, y * 2 + 1, on);
    dot(x * 2 + 1, y * 2 + 1, on);
  };

  // ---- Text from a real font, turned into dots ----
  const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const PAD = 8;
  pen.canvas.width = DW * 2;
  pen.canvas.height = 40;
  const cache = new Map();
  const style = () => VCP.i18n.current.screen;
  // Text our own pixel letters can write, such as numbers, always uses them.
  const usesFont = (str) => style().font && [...str].some((ch) => !VCP.font.has(ch) && ch !== '\u2066' && ch !== '\u2069');
  const setPen = (bold) => {
    const s = style();
    pen.font = `${bold ? s.bold : s.light} ${s.size}px ${s.font}, sans-serif`;
    pen.direction = VCP.i18n.current.dir || 'ltr';
    pen.textAlign = 'left';
  };
  const plain = (str) => str.replace(/[\u2066\u2069]/g, '');
  const raster = (str, bold) => {
    const key = `${VCP.i18n.current.code}|${bold ? 1 : 0}|${str}`;
    if (cache.has(key)) return cache.get(key);
    if (cache.size > 500) cache.clear();
    setPen(bold);
    pen.clearRect(0, 0, pen.canvas.width, pen.canvas.height);
    pen.fillText(str, PAD, PAD + style().base);
    const width = Math.ceil(pen.measureText(str).width);
    const { data, width: stride } = pen.getImageData(0, 0, pen.canvas.width, pen.canvas.height);
    const list = [];
    for (let i = 0; i < stride * 40; i++) {
      if (data[i * 4 + 3] > 105) list.push((i % stride) - PAD, ((i / stride) | 0) - PAD);
    }
    const result = { list, width };
    cache.set(key, result);
    return result;
  };

  // Splits text where a line may end. Chinese may break between characters, but a line
  // must not start with closing punctuation.
  const pieces = (str) => {
    if (VCP.i18n.current.code !== 'zh') return str.split(/(?<= )/);
    return str.match(/[（“《]*(?:[\u2014\u3000-\u9fff\uff00-\uffef]|[^\s\u2014\u201c\u201d\u3000-\u9fff\uff00-\uffef]+)[，。！？：；、）”》—]*\s*|\s+/g) || [str];
  };

  const lcd = {
    W,
    H,
    set,
    clear: () => dots.fill(0),
    rect(x, y, w, h, on = 1) {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, on);
    },
    // rows: array of strings, "#" lit
    sprite(rows, x, y, on = 1) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) if (row[i] === '#') set(x + i, y + j, on);
      });
    },
    measure(str, bold = false) {
      if (!usesFont(str)) return VCP.font.width(plain(str), bold);
      setPen(bold);
      return Math.ceil(pen.measureText(str).width) / 2;
    },
    // Breaks text into lines that fit maxWidth pixels.
    wrap(str, maxWidth, bold = false) {
      const lines = [];
      let line = '';
      for (const piece of pieces(str)) {
        if (line && lcd.measure((line + piece).trimEnd(), bold) > maxWidth) {
          lines.push(line.trimEnd());
          line = piece;
        } else line += piece;
      }
      if (line) lines.push(line.trimEnd());
      return lines;
    },
    // align: 'left' | 'center' | 'right', measured from x
    text(str, x, y, { bold = false, size = 1, align = 'left', on = 1 } = {}) {
      if (!str) return;
      const place = (w) => (align === 'center' ? Math.round(x - w / 2) : align === 'right' ? x - w : x);
      if (usesFont(str)) {
        const { list, width } = raster(str, bold);
        const left = Math.round(place(width / 2) * 2);
        for (let i = 0; i < list.length; i += 2) {
          dot(left + list[i], y * 2 + list[i + 1], on);
          if (bold && style().bold === style().light) dot(left + list[i] + 1, y * 2 + list[i + 1], on);
        }
        return;
      }
      const letters = plain(str);
      const left = place(VCP.font.width(letters, bold) * size);
      VCP.font.draw(
        letters,
        (px, py) => lcd.rect(left + px * size, y + py * size, size, size, on),
        bold,
        (hx, hy) => dot(left * 2 + hx, y * 2 + hy, on)
      );
    },
    // Paints the dots, joining neighbours into strips. A pixel is a whole number of device
    // pixels where possible, so it stays sharp.
    flush() {
      if (!scale) return;
      const half = scale / 2;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const [offset, color] of [[Math.max(1, Math.round(scale / 3)), 'rgba(28,38,16,.16)'], [0, ink]]) {
        ctx.fillStyle = color;
        for (let y = 0; y < DH; y++) {
          const top = Math.round(y * half);
          const height = Math.round((y + 1) * half) - top;
          for (let x = 0; x < DW; x++) {
            if (!dots[y * DW + x]) continue;
            const from = x;
            while (x < DW && dots[y * DW + x]) x++;
            const left = Math.round(from * half);
            ctx.fillRect(left + offset, top + offset, Math.round(x * half) - left, height);
          }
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
    // draw larger and let the browser scale it down evenly.
    const whole = Math.floor(ideal);
    const exact = whole / ideal >= 0.93 && whole > 1;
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
