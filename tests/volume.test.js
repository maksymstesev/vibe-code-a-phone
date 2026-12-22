// The volume slider, listening to the real output.
const { open, check, run } = require('./helpers');
run(async () => {
  const touch = process.argv[2] === 'touch';
  const t = await open({
    touch, fast: false,
    init: () => {
      const connect = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function (to, ...rest) {
        if (to instanceof AudioDestinationNode) { window.ear = this.context.createAnalyser(); connect.call(this, window.ear); }
        return connect.call(this, to, ...rest);
      };
      window.listen = async (ms) => {
        let peak = 0; const data = new Float32Array(2048); const end = performance.now() + ms;
        while (performance.now() < end) { window.ear?.getFloatTimeDomainData(data); for (const v of data) peak = Math.max(peak, Math.abs(v)); await new Promise((r) => setTimeout(r, 10)); }
        return peak;
      };
    },
  });
  const p = t.page;
  const panel = p.locator('.slider');
  const speaker = p.locator('.speaker');
  const beep = async () => { await p.waitForTimeout(150); await t.press('5'); return p.evaluate(() => listen(160)); };
  const drag = async (part) => {
    const b = await p.locator('.track').boundingBox();
    const y = b.y + b.height * (1 - part);
    if (touch) await p.touchscreen.tap(b.x + 5, y);
    else { await p.mouse.move(b.x + 5, b.y + b.height / 2); await p.mouse.down(); await p.mouse.move(b.x + 5, y, { steps: 5 }); await p.mouse.up(); }
    await p.waitForTimeout(150);
  };
  const openPanel = async () => { if (await panel.isHidden()) { if (touch) await speaker.tap(); else await speaker.hover(); } };

  await t.press('5');
  await p.waitForTimeout(400);
  const normal = await beep();
  check('closed at first', await panel.isHidden());
  await openPanel();
  check(touch ? 'a tap opens it' : 'hovering opens it', await panel.isVisible());
  await t.shot('volume-' + (touch ? 'm' : 'd'));
  if (!touch) {
    await p.mouse.move(400, 300); await p.waitForTimeout(500);
    check('moving away closes it', await panel.isHidden());
    await speaker.click(); await p.mouse.move(400, 300); await p.waitForTimeout(500);
    check('a click keeps it open', await panel.isVisible());
  }
  await drag(0.25);
  check('the slider sets the volume', Math.abs((await t.see()).volume - 0.25) < 0.03, (await t.see()).volume);
  const low = await beep();
  await openPanel(); await drag(1);
  const high = await beep();
  check('quieter and louder for real', low < normal * 0.5 && high > normal * 1.3, `${low.toFixed(3)} < ${normal.toFixed(3)} < ${high.toFixed(3)}`);
  await openPanel(); await drag(0);
  check('zero is silent', (await beep()) < 0.001 && (await p.locator('#volume').getAttribute('data-level')) === 'off');
  await openPanel(); await drag(0.6); await p.waitForTimeout(touch ? 2300 : 200);
  if (touch) check('it closes by itself after a touch', await panel.isHidden());
  await t.press('#'); await p.waitForTimeout(150);
  check('# still mutes, and the icon shows it', (await beep()) < 0.001 && (await p.locator('#volume').getAttribute('data-level')) === 'off');
  await openPanel(); await drag(0.5);
  check('moving the slider ends mute', !(await t.see()).muted && (await beep()) > 0.01);
  await openPanel(); await t.page.mouse.click(300, 60); await p.waitForTimeout(400);
  check('a click elsewhere closes it', await panel.isHidden());
  const kept = (await t.see()).volume;
  for (const k of ['Tab', 'ArrowUp', 'ArrowDown', 'Enter', 'Space']) await p.keyboard.press(k);
  check('the keyboard does nothing', (await t.see()).volume === kept && (await panel.isHidden()));
  await p.reload(); await p.waitForFunction(() => window.VCP?.inspect);
  check('the volume is remembered', Math.abs((await t.see()).volume - kept) < 0.01);
  check('no page errors', !t.errors.length, t.errors.join());
  await t.browser.close();
});
