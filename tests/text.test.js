// Every line must use letters the pixel font has, and fit the screen.
const { open, check, run } = require('./helpers');
run(async () => {
  const t = await open();
  const r = await t.page.evaluate(() => {
    const out = [];
    const walk = (v, p) => (typeof v === 'string' ? out.push([p, v]) : Object.entries(v).forEach(([k, x]) => walk(x, `${p}.${k}`)));
    for (const part of ['keys', 'effects', 'screen', 'intro', 'apps', 'thinking', 'thinkingSwarm', 'thinkingShip', 'replies', 'calls', 'over', 'snake']) walk(VCP.text[part], part);
    const longest = VCP.text.apps.reduce((a, b) => (b.length > a.length ? b : a));
    const full = out.map(([p, v]) => [p, v.replace('{app}', longest).replace('{n}', '100').replace('{time}', '10:00')]);
    return {
      glyphs: full.filter(([, v]) => [...v].some((c) => c !== '\n' && !VCP.font.has(c))),
      wide: full.filter(([, v]) => VCP.font.wrap(v, 94).some((l) => VCP.font.width(l) > 94)),
      long: full.filter(([p, v]) => /replies|calls|intro/.test(p) && VCP.font.wrap(v, 94).length > 5).map(([p, v]) => [p, VCP.font.wrap(v, 94).length]),
      thinking: full.filter(([p, v]) => /^thinking/.test(p) && VCP.font.wrap(v, 94).length > 2),
      jokes: out.filter(([p]) => /replies|over|calls/.test(p)).length,
    };
  });
  check('all letters exist', !r.glyphs.length, JSON.stringify(r.glyphs));
  check('no word is too wide', !r.wide.length, JSON.stringify(r.wide));
  check('waiting lines fit', !r.thinking.length, JSON.stringify(r.thinking));
  console.log('lines that need scrolling:', JSON.stringify(r.long), 'jokes:', r.jokes);
  await t.browser.close();
});
