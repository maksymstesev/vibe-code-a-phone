// The language button: switching during a round, remembering, layout direction, no keyboard.
const { open, check, run } = require('./helpers');
run(async () => {
  const only = process.argv.slice(2);
  const t = await open({ touch: !process.env.DESK });
  const codes = await t.page.evaluate(() => VCP.languages.map((l) => l.code));
  const pick = async (code) => {
    await t.page.locator('.globe').click();
    if (code === 'en') await t.shot('menu');
    await t.page.locator(`[data-code="${code}"]`).click();
    await t.page.waitForFunction((c) => VCP.inspect().language === c, code, { polling: 50 }).catch(() => {});
    await t.wait(50);
  };
  check('nine languages', codes.length === 9, codes.join());
  check('starts in English for an English browser', (await t.see()).language === 'en');
  await t.press('navi');
  for (let i = 0; i < 3; i++) { await t.wait(6000); await t.press('navi'); }
  await t.press('8'); await t.wait(9000);
  const before = JSON.stringify((await t.see()).game);
  for (const code of only.length ? only : codes) {
    await pick(code);
    const now = await t.see();
    const page = await t.page.evaluate(() => ({
      note: document.querySelector('.note').textContent === VCP.locales[VCP.inspect().language].page.note,
      key: document.querySelector('[data-key="5"] small').textContent.replace(/\s/g, ''),
      want: VCP.locales[VCP.inspect().language].keys[5].replace(/\s/g, ''),
      dir: document.documentElement.dir,
      fit: Math.min(...[...document.querySelectorAll('.num small')].map((e) => +e.style.getPropertyValue('--fit'))),
      out: [...document.querySelectorAll('.num')].filter((k) => { const a = k.querySelector('.cap').getBoundingClientRect(); const b = k.querySelector('small').getBoundingClientRect(); return b.right > a.right || b.left < a.left; }).map((k) => k.dataset.key),
      side: document.documentElement.scrollWidth > innerWidth,
    }));
    check(`${code}: switches and keeps the round`, now.language === code && JSON.stringify(now.game) === before && page.note && page.key === page.want && page.dir === (code === 'ar' ? 'rtl' : 'ltr') && !page.side && !page.out.length, `smallest key text ${page.fit} ${page.out}`);
    await t.shot(`l-${code}-reply`);
    await t.press('0'); await t.wait(50); await t.shot(`l-${code}-status`);
    await t.press('*'); await t.wait(50); await t.shot(`l-${code}-help`);
    await t.press('navi'); await t.press('c'); await t.wait(50);
  }
  if (!only.length) {
    await pick('uk');
    await t.page.reload();
    await t.page.waitForFunction(() => window.VCP?.inspect, null, { polling: 50 });
    check('the choice is remembered', (await t.see()).language === 'uk');
    await t.page.locator('.globe').click();
    await t.page.locator('.globe').click();
    for (const k of ['Enter', 'Space', 'Tab', 'Enter']) await t.page.keyboard.press(k);
    check('the keyboard does not open the menu', await t.page.locator('.languages').isHidden());
  }
  check('no page errors', !t.errors.length, t.errors.join());
  await t.browser.close();
});
