// On the computer view nothing on the desk may cover the note, the mug's handle or the keyboard.
const { chromium } = require('playwright');
const path = require('path');
const url = 'file://' + path.resolve(__dirname, '../index.html');
const sizes = [[1000, 700], [1000, 1000], [1100, 800], [1280, 620], [1280, 720], [1366, 768], [1440, 900], [1536, 730], [1660, 918], [1920, 950], [2000, 1106], [2560, 1300]];
(async () => {
  const b = await chromium.launch();
  let failed = 0;
  await Promise.all(['en', 'zh', 'hi', 'es', 'ar', 'fr', 'pt', 'uk', 'ru'].map(async (code) => {
    const p = await b.newPage();
    await p.addInitScript((c) => localStorage.setItem('vibe-code-o-phone.language', c), code);
    const bad = [];
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height });
      await p.goto(url);
      await p.waitForFunction(() => window.VCP?.inspect);
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(60);
      const found = await p.evaluate(() => {
        const out = [];
        const sticky = document.querySelector('.note'); // measured where it lands after the keyboard boost
        sticky.style.transition = 'none';
        sticky.classList.add('stuck');
        const box = (s) => document.querySelector(s).getBoundingClientRect();
        const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        const [note, mug, handle, disk, phone] = ['.sheet', '.boost.mug', '.cup > path', '.boost.disk', '.phone'].map(box);
        if (hit(note, handle)) out.push('note covers handle');
        if (hit(note, mug)) out.push('note under mug ' + Math.round(mug.bottom - note.top));
        const board = box('.boost.keyboard');
        if (Math.min(board.right, innerWidth) - Math.max(board.left, 0) < board.width * 0.5) out.push('keyboard off the page');
        if (hit(handle, phone)) out.push('handle on phone');
        if (hit(disk, phone) || hit(disk, box('.intro')) || hit(disk, box('.note'))) out.push('disk overlaps');
        for (const x of [disk.left, (disk.left + disk.right) / 2, disk.right]) {
          for (const y of [disk.top, disk.bottom]) if (document.elementsFromPoint(x, y).some((e) => e.closest('.keyboard'))) out.push('disk on keyboard');
        }
        const text = Math.min(...[...document.querySelectorAll('.sheet p, .sheet dd')].filter((e) => e.offsetHeight).map((e) => parseFloat(getComputedStyle(e).fontSize)));
        if (text < 12) out.push('small text ' + text);
        if (document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight) out.push('scrolls');
        return [...new Set(out)];
      });
      if (found.length) bad.push(`${width}x${height}: ${found.join(', ')}`);
    }
    if (bad.length) failed++;
    console.log(`${bad.length ? 'FAIL' : 'PASS'}  ${code} ${bad.join(' | ')}`);
    await p.close();
  }));
  await b.close();
  process.exit(failed ? 1 : 0);
})();
