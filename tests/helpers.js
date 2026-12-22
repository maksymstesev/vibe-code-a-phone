const path = require('path');
const { chromium } = require('playwright');
const url = 'file://' + path.resolve(__dirname, '../index.html');
const SHOTS = process.env.SHOTS; // folder for screenshots, optional
exports.open = async ({ touch = false, fast = true, init, hash = '', minis = !!hash } = {}) => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] });
  const context = await browser.newContext(
    touch ? { viewport: { width: 390, height: 664 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 720 } }
  );
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const code = process.env.GAME_LANG; // play the test in another language
  if (code) await page.addInitScript((c) => localStorage.setItem('vibe-code-o-phone.language', c), code);
  if (init) await page.addInitScript(init);
  if (fast) await page.clock.install();
  await page.goto(url + hash);
  await page.waitForFunction(() => window.VCP?.inspect);
  if (!minis) await page.evaluate(() => { VCP.minis = {}; }); // no surprises in tests about something else
  if (fast) await page.clock.pauseAt(Date.now() + 5000); // time moves only when a test says so
  const press = async (key) => {
    const box = await page.locator(`[data-key="${key}"]`).boundingBox();
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    if (touch) await page.touchscreen.tap(x, y);
    else await page.mouse.click(x, y);
  };
  const see = () => page.evaluate(() => VCP.inspect());
  const wait = (ms) => (fast ? page.clock.runFor(ms) : page.waitForTimeout(ms));
  const shot = async (name) => SHOTS && page.screenshot({ path: `${SHOTS}/${name}.png`, clip: await page.locator('.stage').boundingBox() });
  return { browser, page, press, see, wait, shot, errors };
};
let failed = 0;
exports.check = (name, ok, extra = '') => {
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name} ${extra}`);
};
exports.run = (fn) => fn().catch((e) => { console.log('FAIL ', e.message); failed++; }).finally(() => process.exit(failed ? 1 : 0));
