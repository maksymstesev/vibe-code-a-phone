// The mug, the disk, the old keyboard and the clean streak. Run on a computer view, or with "touch" on a phone view.
const { open, check, run } = require('./helpers');
run(async () => {
  const touch = process.argv[2] === 'touch';
  const t = await open({ touch, init: () => { const r = Math.random; Math.random = () => window.fixed ?? r(); } });
  const click = async (kind) => {
    const el = t.page.locator(`[data-boost="${kind}"]`);
    await el.click();
    return el.evaluate((e) => ({ wobble: e.classList.contains('wobble'), spent: e.classList.contains('spent') }));
  };
  const ask = async (key) => {
    const before = (await t.see()).game;
    let fromCall = { progress: 0, bugs: 0, limit: 0 }; // what a phone call changed in between
    await t.press(key);
    for (let i = 0; i < 20; i++) {
      const s = (await t.see()).screen;
      if (s === 'reply') break;
      if (s === 'ringing') {
        const a = (await t.see()).game;
        await t.press('navi');
        const b = (await t.see()).game;
        fromCall = { progress: b.progress - a.progress, bugs: b.bugs - a.bugs, limit: b.limit - a.limit };
      }
      if (s === 'call') { await t.wait(4000); await t.press('1'); }
      await t.wait(700);
    }
    await t.wait(2500);
    const now = (await t.see()).game;
    return Object.fromEntries(['progress', 'limit', 'bugs'].map((k) => [k, now[k] - before[k] - fromCall[k]]));
  };
  const newRound = async () => {
    await t.press('navi');
    for (let i = 0; i < 3; i++) { await t.wait(6000); await t.press('navi'); }
  };

  const look = () => t.page.evaluate(() => {
    const seen = (s) => getComputedStyle(document.querySelector(s));
    return { note: seen('.note').display !== 'none' && seen('.note').visibility === 'visible', floppy: +seen('.disk .floppy').opacity, dust: seen('.disk .dust').visibility === 'visible' };
  });
  let r = await click('keyboard');
  check('start screen: the keyboard only shakes, no note', r.wobble && !r.spent && !(await look()).note);
  r = await click('coffee');
  check('start screen: the cup only shakes', r.wobble && !r.spent && !(await t.see()).game);
  await t.press('navi'); await t.wait(1000);
  r = await click('coffee');
  let g = (await t.see()).game;
  check('intro: the cup only shakes', r.wobble && !r.spent && !g.boost);
  await t.press('c'); await newRound();
  await t.page.evaluate(() => (window.fixed = 0)); // lowest rolls: no bugs, +3% for "Do it"

  r = await click('coffee'); await t.wait(3000); await t.shot('coffee-' + (touch ? 'm' : 'd'));
  g = (await t.see()).game;
  check('in a round: coffee starts and the mug is empty', r.spent && g.boost?.kind === 'coffee' && g.boost.left === 3);
  r = await click('model');
  check('only one boost at a time', r.wobble && !r.spent && (await t.see()).game.boost.kind === 'coffee');
  const free = [await ask('1'), await ask('1'), await ask('1')];
  check('3 requests are free', free.every((d) => d.limit === 0 && d.progress === 3), JSON.stringify(free));
  r = await click('coffee');
  check('the empty mug only shakes', r.wobble && !(await t.see()).game.boost);
  check('the next request costs again', (await ask('1')).limit === -2);

  r = await click('model'); await t.wait(3000); await t.shot('model-' + (touch ? 'm' : 'd'));
  await t.page.waitForTimeout(900);
  let v = await look();
  check('the used disk is gone, dust remains', v.floppy === 0 && v.dust);
  const big = [await ask('1'), await ask('1')];
  check('dust stays while it runs', (await look()).dust);
  check('bigger model: double progress, double cost', r.spent && big.every((d) => d.limit === -4 && d.progress === 6), JSON.stringify(big));

  await ask('1');
  await t.page.waitForTimeout(1200);
  v = await look();
  check('dust is gone after 3 requests', !v.dust && v.floppy === 0 && !(await t.see()).game.boost);

  const before = (await t.see()).game;
  r = await click('keyboard'); await t.page.waitForTimeout(2000); await t.wait(3000); await t.shot('keyboard-' + (touch ? 'm' : 'd'));
  g = (await t.see()).game;
  check('keyboard: +8% at no cost', r.spent && g.progress === before.progress + 8 && g.limit === before.limit && g.bugs === before.bugs);
  check('the note appears after it', (await look()).note === !touch);
  r = await click('keyboard');
  check('it works only once', r.wobble && (await t.see()).game.progress === g.progress);

  // Drain the battery with early launches. The streak is ready, but only building may recharge.
  for (let i = 0; i < 30 && (await t.see()).game.limit > 48; i++) await ask('9');
  check('a launch attempt does not recharge', !(await t.see()).game.used.charge);
  let charged = null;
  for (let i = 0; i < 8 && !charged; i++) { const d = await ask('1'); if (d.limit > 20) charged = d; }
  g = (await t.see()).game;
  await t.shot('charge-' + (touch ? 'm' : 'd'));
  check('clean streak refills the battery', g.limit === 100 && g.used.charge, JSON.stringify(charged));
  for (let i = 0; i < 40 && (await t.see()).game.limit > 45; i++) await ask('9');
  for (let i = 0; i < 4; i++) await ask('1');
  check('only once per round', (await t.see()).game.limit < 50);

  await t.press('c'); await t.wait(100); await t.press('navi'); await t.wait(100);
  check('leaving the round resets the desk', (await t.page.locator('.boost.spent').count()) === 0 && !(await look()).note);
  await t.page.evaluate(() => (window.fixed = undefined));
  await newRound(); await t.press('1');
  check('a boost during thinking keeps the request', (await click('coffee')).spent && (await t.see()).screen === 'thinking');
  await t.wait(6000);
  g = (await t.see()).game;
  check('and makes it free', g.limit === 100 && g.requests === 1 && g.boost.left === 2);
  for (const k of ['Enter', 'Space', 'Tab', 'Enter']) await t.page.keyboard.press(k);
  check('the keyboard does nothing', !(await t.see()).game.used.model);
  check('no page errors', !t.errors.length, t.errors.join());
  await t.browser.close();
});
