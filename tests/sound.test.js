// Listens to the real audio output, in real time. Also vibration, shake and the keyboard.
const { open, check, run } = require('./helpers');
run(async () => {
  const t = await open({
    fast: false,
    init: () => {
      const connect = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function (to, ...rest) {
        if (to instanceof AudioDestinationNode) {
          window.ear = this.context.createAnalyser();
          connect.call(this, window.ear);
        }
        return connect.call(this, to, ...rest);
      };
      window.buzzes = [];
      navigator.vibrate = (p) => window.buzzes.push(p);
      // Loudest sample heard over the given time
      window.listen = async (ms) => {
        let peak = 0;
        const data = new Float32Array(2048);
        const end = performance.now() + ms;
        while (performance.now() < end) {
          window.ear?.getFloatTimeDomainData(data);
          for (const v of data) peak = Math.max(peak, Math.abs(v));
          await new Promise((r) => setTimeout(r, 15));
        }
        return peak;
      };
      const random = Math.random;
      Math.random = () => window.fixed ?? random();
    },
  });
  const listen = (ms) => t.page.evaluate((n) => listen(n), ms);
  const loud = 0.02;
  await t.press('1');
  let [peak] = [await listen(150)];
  await t.press('5'); peak = Math.max(peak, await listen(150));
  check('keys beep', peak > loud, peak.toFixed(3));
  await t.press('#'); await t.wait(150);
  await t.press('5'); peak = await listen(200);
  check('# mutes the beeps', peak < 0.001, peak.toFixed(4));
  await t.press('#'); await t.press('c'); await t.press('c'); await t.press('c');
  check('keys buzz', (await t.page.evaluate(() => buzzes.length)) > 0);

  const blank = await t.see();
  for (const k of ['Enter', 'Space', 'Tab', 'Enter', '7', '2', '2', '7', 'ArrowDown']) await t.page.keyboard.press(k);
  check('the keyboard does nothing', JSON.stringify(blank) === JSON.stringify(await t.see()));

  // Lowest random numbers: the first call comes after 6 requests.
  await t.page.evaluate(() => (window.fixed = 0));
  for (let i = 0; i < 7; i++) await t.press('navi');
  for (let i = 0; i < 60 && (await t.see()).screen !== 'ringing'; i++) {
    const s = await t.see();
    if (s.screen !== 'thinking') await t.press('7');
    await t.wait(400);
  }
  check('the phone rings', (await t.see()).ringing);
  peak = await listen(900);
  check('the ringtone is audible', peak > loud, peak.toFixed(3));
  const moved = await t.page.evaluate(async () => {
    const seen = new Set();
    for (let i = 0; i < 12; i++) { seen.add(Math.round(document.querySelector('#lcd').getBoundingClientRect().left * 4)); await new Promise((r) => setTimeout(r, 23)); }
    return seen.size;
  });
  check('the phone and its screen shake', moved > 2, moved + ' positions');
  check('the device buzzes', await t.page.evaluate(() => buzzes.some((b) => Array.isArray(b))));
  await t.press('#'); await t.wait(150);
  peak = await listen(500);
  check('# mutes the ringtone', peak < 0.001, peak.toFixed(4));
  await t.press('#'); peak = await listen(900);
  check('# brings it back', peak > loud);
  await t.press('navi'); await t.wait(250);
  peak = await listen(900);
  check('answering stops the ringtone', peak < 0.001 && !(await t.see()).ringing, peak.toFixed(4));
  check('the shake stops too', await t.page.evaluate(() => !document.querySelector('#phone').classList.contains('ringing')));
  await t.press('1');
  for (let i = 0; i < 30 && (await t.see()).screen !== 'reply'; i++) await t.wait(300);
  await t.wait(700);
  await t.page.locator('[data-boost="keyboard"]').click();
  peak = await listen(900);
  check('the old keyboard clicks', peak > loud, peak.toFixed(3));
  await t.wait(1500);
  check('no page errors', !t.errors.length, t.errors.join());
  await t.browser.close();
});
