// Plays whole rounds through the real keys. Run one part: node round.test.js win | bugs | limit
const { open, check, run } = require('./helpers');
run(async () => {
  const part = process.argv[2] || 'win';
  const t = await open({ touch: true, minis: true });
  const start = async () => {
    await t.press('navi');
    for (let i = 0; i < 3; i++) { await t.wait(6000); await t.press('navi'); }
  };
  // Plays until the round ends, pausing like a person: replies are read for about 4 seconds.
  const playRound = async (choose, name) => {
    let ms = 18000;
    let calls = 0;
    let minis = 0;
    let read = true; // has the current reply been read?
    for (let i = 0; i < 1500; i++) {
      const s = await t.see();
      if (s.screen === 'over' || s.screen === 'ending') break;
      let step = 500;
      if (s.screen === 'thinking') step = 500;
      else if (s.screen === 'miniCard') { minis++; ms += 3000; await t.wait(3000); await t.press('navi'); step = 60; }
      else if (s.screen === 'mini') {
        step = 60;
        if (s.kind === 'deploy' && s.mini.at > s.mini.zone + 3 && s.mini.at < s.mini.zone + 15) await t.press('navi');
        if (s.kind === 'merge') await t.press('3');
        if (s.kind === 'human') await t.press('navi');
      } else if (s.screen === 'miniResult') { ms += 3000; await t.wait(3000); await t.press('navi'); }
      else if (s.screen !== 'ringing' && !read) { read = true; step = 4000; }
      else if (s.screen === 'ringing') { calls++; await t.shot('ring'); await t.press(calls % 2 ? 'navi' : 'c'); }
      else if (s.screen === 'call') { await t.shot('call' + calls); await t.press('1'); }
      else if (s.game.over) step = (await t.press('navi'), 0);
      else { read = false; await t.press(choose(s.game)); }
      if (step) await t.wait(step);
      ms += step;
      if (i === 12) await t.shot(name + '-mid');
    }
    const end = (await t.see()).game;
    await t.wait(600); await t.shot(name + '-ending');
    await t.wait(6000); await t.shot(name + '-over');
    return { end, calls, minis, minutes: ms / 60000 };
  };
  const careful = (g) => (g.progress >= 100 && g.bugs <= 3 ? '9' : g.progress >= 100 || g.bugs >= 5 ? '5' : ['1', '2', '1', '3'][Math.floor(Math.random() * 4)]);

  let r;
  if (part === 'win') {
  await t.shot('idle');
  await t.press('navi'); await t.wait(5000); await t.shot('intro');
  await t.press('c'); check('C leaves the intro', (await t.see()).screen === 'idle');

  await start();
  for (let i = 0; i < 4; i++) {
    r = await playRound(careful, 'win');
    if (r.end.over === 'win') break;
    await t.press('navi'); for (let j = 0; j < 3; j++) { await t.wait(6000); await t.press('navi'); }
  }
  check('a round can be won by shipping', r.end.over === 'win', JSON.stringify(r.end));
  check('a round takes 3 to 5 minutes', r.minutes >= 3 && r.minutes <= 5, r.minutes.toFixed(1) + ' min');
  check('calls came in', r.calls >= 1, r.calls);
  check('the launch game came before shipping', r.minis >= 1, r.minis + ' mini games');

  await t.press('navi'); await t.wait(100);
  const fresh = (await t.see()).game;
  check('restart resets everything', fresh.progress === 0 && fresh.bugs === 0 && fresh.limit === 100 && fresh.requests === 0 && !fresh.over);
  for (let i = 0; i < 3; i++) { await t.wait(6000); await t.press('navi'); }
  await t.press('8'); await t.wait(1000); await t.shot('swarm'); await t.wait(6000); await t.shot('swarm-reply');
  await t.press('0'); await t.wait(100); await t.shot('status'); await t.press('navi');
  await t.press('*'); await t.wait(100); await t.shot('help'); await t.press('down'); await t.press('navi'); await t.shot('help2'); await t.press('c');
  await t.press('c'); await t.wait(100); await t.shot('quit'); await t.press('c');
  check('C twice returns to the round', (await t.see()).screen === 'reply');
  await t.press('#'); await t.shot('mute'); await t.press('#'); await t.wait(1500);
  } else {
  await start();
  r = await playRound(() => (part === 'bugs' ? '8' : '6'), part);
  check(`a round can be lost to ${part}`, r.end.over === part, JSON.stringify(r.end));
  }
  check('no page errors', !t.errors.length, t.errors.join());
  await t.browser.close();
});
