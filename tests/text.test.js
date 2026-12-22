// Every language must have the same texts as English, letters its screen font has, and lines that fit.
const { open, check, run } = require('./helpers');
run(async () => {
  const t = await open();
  const codes = await t.page.evaluate(() => VCP.languages.map((l) => l.code));
  for (const code of codes) {
    const r = await t.page.evaluate(async (code) => {
      await VCP.i18n.use(code);
      const flat = (v, p = '', out = {}) => {
        if (typeof v === 'string') out[p] = v;
        else for (const [k, x] of Object.entries(v)) flat(x, `${p}.${k}`, out);
        return out;
      };
      const mine = flat(VCP.text);
      const english = flat(VCP.locales.en);
      const same = (p) => p.includes('bugForms');
      const keys = (o) => Object.keys(o).filter((p) => !same(p));
      const vars = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
      const lcd = VCP.createLcd(document.querySelector('#lcd'));
      const m = VCP.i18n.current.screen;
      const body = Math.floor((m.foot - m.top + 1) / m.line);
      const longest = VCP.text.apps.reduce((a, b) => (lcd.measure(b) > lcd.measure(a) ? b : a));
      const shown = Object.entries(mine).filter(([p]) => !p.startsWith('.page')).map(([p, v]) => [p, v.replace('{app}', longest).replace('{n}', '100').replace('{time}', '10:00')]);
      const count = (v) => v.split('\n').flatMap((x) => lcd.wrap(x, 94)).length;
      const loaded = [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/"/g, ''));
      return {
        missing: keys(english).filter((p) => !(p in mine)),
        extra: keys(mine).filter((p) => !(p in english)),
        swarm: VCP.text.keys[8] === 'ZERG IT' ? [] : [VCP.text.keys[8]], // stays in English everywhere
        vars: keys(english).filter((p) => p in mine && vars(mine[p]) !== vars(english[p])),
        forms: new Intl.PluralRules(code).resolvedOptions().pluralCategories.filter((c) => c !== 'other' && !VCP.text.screen.bugForms[c] && !['es', 'fr', 'pt'].includes(code)),
        letters: m.font ? [] : [...new Set(shown.map(([, v]) => v).join(''))].filter((c) => c !== '\n' && !VCP.font.has(c)),
        font: !m.font || loaded.includes(m.font.split(',')[0].replace(/"/g, '')),
        wide: shown.filter(([, v]) => v.split('\n').flatMap((x) => lcd.wrap(x, 94)).some((l) => lcd.measure(l) > 94)),
        labels: shown.filter(([p, v]) => /screen\.(start|next|go|ok|again|more|prompt|quitYes|answer|reject|calling|soundO|noChange|idleName|minis|holdHint)|over.*title|snake\.title|\.short|from|minis\.(free|skip)|minis.*(title|ask|\.go)|snake\.(over|score|best)/.test(p) && lcd.measure(v) > 94).map(([p]) => p),
        status: ['progress', 'bugs', 'limit'].filter((k) => lcd.measure(VCP.text.screen[k]) > 66),
        thinking: shown.filter(([p, v]) => /^.thinking/.test(p) && count(v) > 2),
        tall: shown.filter(([p, v]) => /replies|calls|intro|over.*lines|boosts.*lines|minis.*(win|lose|Line)/.test(p) && count(v) > body + 3).map(([p, v]) => [p, count(v)]),
        // The ending and its score must fit on one page for every app, so one press restarts.
        endings: ['win', 'bugs', 'limit'].flatMap((k) => VCP.text.over[k].lines.flatMap((l, i) => (k === 'win' ? VCP.text.apps : ['']).map((app) => [`${k} ${i} ${app}`, count(l.replace('{app}', app)) + count(VCP.text.over.stats.replace('{n}', '100').replace('{time}', '10:00'))]))).filter(([, n]) => n > body),
        // The explaining card must fit without scrolling, with the skip line under it.
        cards: Object.entries(VCP.text.minis).filter(([, v]) => v.how && count(`${v.how}\n${VCP.text.minis.skip}`) > body).map(([k]) => k),
        menu: Object.values(VCP.text.minis).filter((v) => v.title && lcd.measure(`7 ${v.title}`) > 94).map((v) => v.title),
        begs: VCP.text.minis.standup.begs.filter((v) => count(v) > 2),
        both: lcd.measure(VCP.text.minis.merge.both) > 80 ? [1] : [],
        scroll: shown.filter(([p, v]) => /replies|calls|boosts.*lines/.test(p) && count(v) > body).length,
        small: [...document.querySelectorAll('.num small')].length,
      };
    }, code);
    const { scroll, small, ...problems } = r;
    const bad = Object.entries(problems).filter(([k, v]) => (k === 'font' ? !v : v.length));
    check(`${code}: same texts, all letters, everything fits`, !bad.length, JSON.stringify(bad) + ` (${scroll} replies need scrolling)`);
  }
  await t.browser.close();
});
