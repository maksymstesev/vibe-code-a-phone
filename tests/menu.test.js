// Holding the wide key: the list of mini games, and never during a round.
const { open, check, run } = require('./helpers');
run(async () => {
  const t = await open({ minis: true });
  const centre = async (key) => { const b = await t.page.locator(`[data-key="${key}"]`).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const hold = async (ms) => {
    await t.page.mouse.move(...(await centre('navi')));
    await t.page.mouse.down();
    await t.wait(ms);
    const during = (await t.see()).screen;
    await t.page.mouse.up();
    return during;
  };
  const at = async () => (await t.see()).screen;
  await t.shot('idle-hint');
  check('1.9 seconds is not enough', (await hold(1900)) === 'idle');
  check('and starts the game on release', !!(await t.see()).game && (await at()) !== 'miniMenu');
  check('no menu during the intro', (await hold(2500)) !== 'miniMenu');
  await t.press('c'); await t.press('c'); await t.press('c'); await t.wait(50);
  while ((await at()) !== 'idle') { await t.press('c'); await t.wait(50); }

  check('2 seconds opens the menu', (await hold(2050)) === 'miniMenu' && (await at()) === 'miniMenu');
  await t.shot('mini-menu');
  for (let i = 0; i < 9; i++) await t.press('down');
  check('down stops at the last game', (await t.see()).chosen === 6);
  await t.shot('mini-menu-end');
  await t.press('up'); await t.press('up');
  await t.press('navi'); await t.wait(50);
  let s = await t.see();
  check('the wide key opens the chosen game', s.screen === 'miniCard' && s.kind === 'human' && !s.building, s.kind);
  await t.press('navi'); await t.wait(100);
  check('it plays', (await at()) === 'mini');
  await t.press('navi'); await t.wait(3000); // no squares marked: wrong
  check('then shows the result', (await at()) === 'miniResult');
  await t.press('navi'); await t.wait(50);
  s = await t.see();
  check('and returns to the menu', s.screen === 'miniMenu' && !s.game && s.chosen === 4);
  const kinds = ['squash', 'standup', 'deploy', 'merge', 'human', 'rain', 'rush'];
  let all = true;
  for (let i = 0; i < 7; i++) { await t.press(String(i + 1)); s = await t.see(); all = all && s.kind === kinds[i]; await t.press('c'); await t.wait(30); all = all && (await at()) === 'miniMenu'; }
  check('keys 1 to 7 open each game, C returns', all);
  await t.page.locator('[data-boost="coffee"]').click();
  check('boosts stay off in the menu', !(await t.see()).game);
  await t.press('c');
  check('C leaves the menu', (await at()) === 'idle');

  // Sliding off the key
  await t.page.mouse.move(...(await centre('navi'))); await t.page.mouse.down(); await t.wait(500);
  await t.page.mouse.move(5, 300); await t.wait(3000); await t.page.mouse.up();
  check('sliding off does nothing', (await at()) === 'idle' && !(await t.see()).game);

  await t.press('navi');
  for (let i = 0; i < 3; i++) { await t.wait(6000); await t.press('navi'); }
  check('a round is running', (await t.see()).building);
  await hold(2500);
  check('no menu during a round', (await at()) !== 'miniMenu' && (await t.see()).building);
  await t.press('1'); await t.wait(100); await hold(2500); await t.wait(5000);
  check('nor while the AI answers', (await at()) !== 'miniMenu');
  // Lose the round, then hold on the result screen
  for (let i = 0; i < 80 && (await at()) !== 'over'; i++) { s = await t.see(); await t.press(s.screen === 'miniCard' || s.screen === 'mini' ? 'c' : s.screen === 'ringing' || s.game?.over ? 'navi' : '8'); await t.wait(1800); }
  await t.wait(5000);
  check('after the round it works again', (await at()) === 'over' && (await hold(2100)) === 'miniMenu', await at());
  check('no page errors', !t.errors.length, t.errors.join());
  await t.browser.close();
});
