// Plays every mini game well, badly and not at all. Run one: node minis.test.js squash
require('../js/game.js');
const { open, check, run } = require('./helpers');

// What a good and a bad player press. Returns a key, or null to wait.
const good = {
  squash: (m) => (m.up.length ? String(m.up[0]) : null),
  standup: () => null,
  deploy: (m) => (m.at > m.zone + 4 && m.at < m.zone + m.width - 4 ? 'navi' : null),
  merge: (m) => m.good,
  human: (m, memory) => { const next = m.bugs[memory.n || 0]; memory.n = (memory.n || 0) + 1; return next ? String(next) : 'navi'; },
  rain: (m) => { const low = [...m.drops].sort((a, b) => b.y - a.y)[0]; return !low || low.lane === m.lane ? null : low.lane < m.lane ? '4' : '6'; },
  rush: (m) => { const r = [...m.runners].sort((a, b) => b.y - a.y).find((x) => x.type === 'bug' && x.y > 0 && !m.runners.some((o) => o.lane === x.lane && o.y > x.y)); return r ? String(r.lane + 1) : null; },
};
const bad = {
  squash: () => null,
  standup: () => '5',
  deploy: (m) => (m.at < m.zone - 6 ? 'navi' : null),
  merge: (m) => (m.good === '1' ? '2' : '1'),
  human: () => 'navi',
  rain: (m) => (m.lane > 0 ? '4' : null),
  rush: () => null,
};
const winning = { squash: (d) => d.bugs === -3, standup: (d) => d.limit === 5, deploy: (d) => d.bugs === 0, merge: (d) => d.progress === 5, human: (d) => d.free === 1, rain: (d) => d.limit >= 8, rush: (d) => d.bugs <= -2 };
const losing = { squash: (d) => d.bugs === 0, standup: (d) => d.limit === 0, deploy: (d) => d.bugs === 2, merge: (d) => d.bugs === 1, human: (d) => !d.free, rain: (d) => d.limit <= 5, rush: (d) => d.bugs === 0 };

run(async () => {
  const kinds = process.argv[2] ? [process.argv[2]] : Object.keys(good);
  for (const kind of kinds) {
    const t = await open({ touch: true, hash: '#try-' + kind });
    // Room for every reward: some bugs, half the limit used
    await t.page.evaluate(() => { VCP.rules.start.bugs = 5; VCP.rules.start.limit = 50; });
    const play = async (choose) => {
      await t.press('navi');
      const card = await t.see();
      await t.shot(`mini-${kind}-card`);
      await t.press('navi');
      const memory = {};
      let ms = 0;
      for (let i = 0; i < 400; i++) {
        const s = await t.see();
        if (s.screen !== 'mini') break;
        const key = choose(s.mini, memory);
        if (key) await t.press(key);
        if (ms > 2900 && ms < 3050) await t.shot(`mini-${kind}-play`);
        await t.wait(60);
        ms += 60;
      }
      await t.wait(4000);
      const end = await t.see();
      return { card: card.screen, end, seconds: ms / 1000 };
    };
    let r = await play(good[kind]);
    await t.shot(`mini-${kind}-win`);
    check(`${kind}: card, then a good player wins`, r.card === 'miniCard' && r.end.screen === 'miniResult' && winning[kind](r.end.delta), `${JSON.stringify(r.end.delta)} in ${r.seconds.toFixed(0)} s`);
    check(`${kind}: at most 15 seconds`, r.seconds <= 15.5);
    await t.press('navi'); await t.wait(100);
    check(`${kind}: the round goes on`, (await t.see()).building && !(await t.see()).game.over);
    if (kind === 'human') { await t.press('1'); await t.wait(9000); check('human: the next request was free', (await t.see()).game.limit === 50); }
    await t.press('c'); await t.wait(50); await t.press('navi'); await t.wait(50);
    r = await play(bad[kind]);
    check(`${kind}: a bad player gets no reward`, r.end.screen === 'miniResult' && losing[kind](r.end.delta), JSON.stringify(r.end.delta));
    await t.press('navi'); await t.wait(100); await t.press('c'); await t.wait(50); await t.press('navi'); await t.wait(50);
    await t.press('navi');
    await t.press('c');
    let s = await t.see();
    check(`${kind}: C skips at no cost`, s.screen !== 'miniCard' && s.game.bugs === 5 && s.game.limit === 50 && s.game.progress === 0, s.screen);
    check(`${kind}: no page errors`, !t.errors.length, t.errors.join());
    await t.browser.close();
  }
  if (process.argv[2]) return;
  // The rules: how often they come, and never too many
  const all = Object.keys(good);
  const seen = Object.fromEntries(all.map((k) => [k, 0]));
  let most = 0, total = 0, close = 0, over = 0;
  const N = 20000;
  for (let i = 0; i < N; i++) {
    const g = VCP.createGame();
    let count = 0, lastAt = -9;
    while (!g.over) {
      let key = g.canShip() ? '9' : g.progress >= 100 || g.bugs >= 6 ? '56'[Math.random() < 0.15 ? 1 : 0] : '1238'[Math.floor(Math.random() * 3.3)];
      if (key === '9' && g.needsDeploy(all)) { seen.deploy++; g.endMini('deploy', Math.random() < 0.6 ? 1 : 0); continue; }
      const { outcome } = g.request(key);
      const call = g.takeCall();
      if (call) g.endCall(call, true);
      const mini = call ? null : g.takeMini(key, outcome, all);
      if (mini) {
        seen[mini]++; count++; total++;
        if (g.requests - lastAt < 3) close++;
        lastAt = g.requests;
        g.endMini(mini, mini === 'merge' ? 'good' : Math.random());
        if (g.over) over++;
      }
    }
    most = Math.max(most, count);
  }
  check('at most two per round, spread out', most === 2 && !close, `average ${(total / N).toFixed(1)}`);
  check('a mini game never ends a round', !over);
  check('every kind turns up', all.every((k) => seen[k] > N * 0.03), all.map((k) => `${k} ${((100 * seen[k]) / N).toFixed(0)}%`).join(', '));
});
