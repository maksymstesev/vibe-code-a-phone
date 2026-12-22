// The rare forum call: how often it comes, when, and what copying does.
require('../js/game.js');
const { open, check, run } = require('./helpers');
run(async () => {
  let rounds = 0, forum = 0, twice = 0, early = 0, late = 0;
  for (let i = 0; i < 20000; i++) {
    const g = VCP.createGame();
    let seen = 0;
    rounds++;
    while (!g.over) {
      g.request(g.canShip() ? '9' : g.progress >= 100 || g.bugs >= 6 ? '5' : '123'[Math.floor(Math.random() * 3)]);
      const call = g.takeCall();
      if (call === 'forum') { seen++; if (g.requests < 10) early++; if (g.requests > 24) late++; }
      if (call) g.endCall(call, true);
    }
    if (seen) forum++;
    if (seen > 1) twice++;
  }
  const share = forum / rounds;
  check('it comes in at most a third of rounds', share > 0.15 && share < 1 / 3, (share * 100).toFixed(0) + '%');
  check('once per round, around the middle', !twice && !early && late / forum < 0.05, `late ${late} of ${forum}`);

  const t = await open({ touch: true, init: () => { const r = Math.random; Math.random = () => window.fixed ?? r(); } });
  const fix = (v) => t.page.evaluate((x) => (window.fixed = x), v);
  for (const [luck, key, change, name] of [[0, 'navi', -3, 'good'], [0.9, 'navi', 2, 'bad'], [0, 'c', 0, 'rejected']]) {
    await fix(0); // the forum call is on, after 10 requests
    await t.press('navi');
    for (let i = 0; i < 3; i++) { await t.wait(6000); await t.press('navi'); }
    let got = null;
    for (let i = 0; i < 120 && !got; i++) {
      const s = await t.see();
      if (s.screen === 'ringing') {
        const words = await t.page.locator('#live').textContent();
        if (words.startsWith('Forum guy')) {
          if (name === 'good') { await t.wait(300); await t.shot('forum-ring'); }
          const bugs = s.game.bugs;
          await fix(luck); await t.press(key); await fix(0);
          got = { change: (await t.see()).game.bugs - bugs };
          await t.wait(5000); await t.shot('forum-' + name);
        } else await t.press('navi');
      } else if (s.screen === 'call') { await t.wait(4000); await t.press('1'); }
      else if (s.screen === 'thinking') await t.wait(700);
      else { await t.wait(1500); await t.press(s.game.bugs < 3 ? '8' : '7'); }
    }
    check(`forum call, ${name}: bugs change by ${change}`, got?.change === change, JSON.stringify(got));
    await t.press('1'); await t.wait(4000); await t.press('c'); await t.wait(50); await t.press('navi'); await t.wait(50);
    check('back on the start screen', (await t.see()).screen === 'idle');
  }
  check('no page errors', !t.errors.length, t.errors.join());
  await t.browser.close();
});
