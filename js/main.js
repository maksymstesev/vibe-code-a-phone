// Wires the page together. Step 1: the look, the two layouts and the keys.
{
  const { text, font } = VCP;
  const $ = (id) => document.getElementById(id);

  // ---------- Desk: title, note, key card ----------
  for (const el of document.querySelectorAll('[data-text]')) el.textContent = text.page[el.dataset.text];

  // The title is set in the phone's own pixel font.
  const title = $('title');
  title.setAttribute('aria-label', text.page.title.join(''));
  const LINE = 10;
  let path = '';
  let widest = 0;
  text.page.title.forEach((line, row) => {
    widest = Math.max(widest, font.width(line, true) + 1);
    font.draw(line, (x, y) => (path += `M${x} ${y + row * LINE}h1v1h-1z`), true);
  });
  const height = text.page.title.length * LINE - 2;
  title.innerHTML = `<svg viewBox="0 0 ${widest} ${height}" shape-rendering="crispEdges" aria-hidden="true"><path d="${path}"/></svg>`;

  $('sheet').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0, '*', '#']
    .map((k) => `<div><dt>${k}</dt><dd>${text.keys[k]}</dd></div>`)
    .join('');

  // ---------- Phone screen ----------
  const lcd = VCP.createLcd($('lcd'));

  const ROBOT = [
    '...........##...........',
    '...........##...........',
    '....################....',
    '...##################...',
    '..####............####..',
    '..###..............###..',
    '..###...##....##...###..',
    '#####..####..####..#####',
    '#####..####..####..#####',
    '#####...##....##...#####',
    '..###..............###..',
    '..###....######....###..',
    '..####....####....####..',
    '...##################...',
    '....################....',
  ];
  const BLINK = ROBOT.map((row, i) =>
    i === 6 || i === 7 || i === 9 ? row.slice(0, 5) + '..............' + row.slice(19) : row
  );

  const statusBar = () => {
    // signal on the left, battery (the usage limit) on the right
    for (let i = 0; i < 4; i++) lcd.rect(1 + i * 3, 6 - i * 2, 2, 2 + i * 2);
    lcd.rect(80, 1, 14, 7);
    lcd.rect(81, 2, 12, 5, 0);
    lcd.rect(94, 3, 1, 3);
    for (let i = 0; i < 3; i++) lcd.rect(82 + i * 4, 3, 3, 3);
  };

  const idle = (blink = false) => {
    lcd.clear();
    statusBar();
    lcd.sprite(blink ? BLINK : ROBOT, 36, 13);
    lcd.text(text.screen.idleName, 48, 34, { bold: true, align: 'center' });
    lcd.text(text.screen.idleSoftkey, 48, 54, { bold: true, align: 'center' });
    lcd.flush();
  };

  let busyUntil = 0;
  let backTimer = 0;

  const show = (id) => {
    lcd.clear();
    statusBar();
    const action = text.keys[id];
    if (id === 'navi') {
      font.wrap(text.screen.previewStart, 92).forEach((line, i) => lcd.text(line, 2, 14 + i * 10));
    } else if (id.length === 1 && id !== 'c') {
      lcd.text(id, 48, 15, { bold: true, size: 3, align: 'center' });
      lcd.text(action, 48, 46, { bold: true, align: 'center' });
    } else {
      lcd.text(action, 48, 28, { bold: true, align: 'center' });
    }
    lcd.flush();
    $('live').textContent = id === 'navi' ? text.screen.previewStart : action;
    busyUntil = Date.now() + 2500;
    clearTimeout(backTimer);
    backTimer = setTimeout(idle, 2500);
  };

  VCP.createPhone({
    navrow: $('navrow'),
    keypad: $('keypad'),
    onPress: (id) => (id === 'c' ? (clearTimeout(backTimer), (busyUntil = 0), idle()) : show(id)),
  });

  idle();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(() => {
      if (Date.now() < busyUntil) return;
      idle(true);
      setTimeout(() => Date.now() >= busyUntil && idle(), 160);
    }, 3600);
  }
}
