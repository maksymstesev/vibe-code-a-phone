// Wires the page together: the desk, then one small screen for each state of the phone.
// Screens look their words up each time they draw, so the language can change at any moment.
const start = () => {
  const { font, sound, i18n } = VCP;
  let { text } = VCP; // the current language; replaced by setLanguage
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const fill = (str, values) => str.replace(/\{(\w+)\}/g, (_, name) => values[name]);
  const capital = (str) => str[0].toUpperCase() + str.slice(1);

  // Deals every line of a list once before repeating any. Returns the line's position,
  // which is the same line in every language.
  const decks = new Map();
  const deal = (name, list) => {
    let deck = decks.get(name);
    if (!deck?.length) {
      deck = list.map((_, i) => i);
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      decks.set(name, deck);
    }
    return deck.pop();
  };

  // ---------- Desk: title, note, card ----------
  const TITLE_LINE = 10;
  const dressDesk = () => {
    for (const el of document.querySelectorAll('[data-text]')) el.textContent = text.page[el.dataset.text];
    // The title is set in the phone's own pixel font.
    const title = $('title');
    title.setAttribute('aria-label', text.page.title.join(''));
    let path = '';
    let widest = 0;
    text.page.title.forEach((line, row) => {
      widest = Math.max(widest, font.width(line, true) + 1);
      font.draw(line, (x, y) => (path += `M${x} ${y + row * TITLE_LINE}h1v1h-1z`), true);
    });
    const height = text.page.title.length * TITLE_LINE - 2;
    title.innerHTML = `<svg viewBox="0 0 ${widest} ${height}" shape-rendering="crispEdges" aria-hidden="true"><path d="${path}"/></svg>`;
    $('sheet').innerHTML = Object.entries(text.effects)
      .map(([key, effect]) => `<div><dt>${key}</dt><dd>${effect}</dd></div>`)
      .join('');
    fitNote();
  };

  // Texts differ in length, so the note shrinks its letters until it ends below the mug.
  const fitNote = () => {
    const note = document.querySelector('.sheet');
    const mug = document.querySelector('.boost.mug');
    note.style.removeProperty('--fit');
    if (getComputedStyle(mug).display === 'grid') return; // no desk: the mug is a small button
    for (let fit = 1; fit >= 0.7; fit -= 0.03) {
      note.style.setProperty('--fit', fit.toFixed(2));
      if (note.getBoundingClientRect().top >= mug.getBoundingClientRect().bottom + 4) return;
    }
  };
  addEventListener('resize', fitNote);
  document.fonts.addEventListener('loadingdone', fitNote);

  // ---------- Drawing helpers ----------
  const lcd = VCP.createLcd($('lcd'));
  const WIDTH = 94;
  const rtl = () => i18n.current.dir === 'rtl';
  const metrics = () => i18n.current.screen; // line height and rows for the current script
  const bodyLines = () => Math.floor((metrics().foot - metrics().top + 1) / metrics().line);

  const ROBOT = [
    '...........##...........',
    '...........##...........',
    '....################....',
    '...##################...',
    '..####............####..',
    '..###..............###..',
    '..###...##....##...###..',
    '#####..####..####..#####',
    '#####..####..####..#####',
    '#####...##....##...#####',
    '..###..............###..',
    '..###....######....###..',
    '..####....####....####..',
    '...##################...',
    '....################....',
  ];
  const BLINK = ROBOT.map((row, i) =>
    i === 6 || i === 7 || i === 9 ? row.slice(0, 5) + '..............' + row.slice(19) : row
  );
  const BUG = ['#.....#', '.#.#.#.', '..###..', '#.###.#', '.#####.', '#.###.#', '..###..'];
  const CUP = ['.#.#...', '.#.#...', '#####..', '#######', '#####.#', '#######', '.###...'];
  const CHIP = ['.#.#.#.', '#######', '.#...#.', '##.#.##', '.#...#.', '#######', '.#.#.#.'];
  const HANDSET = [
    '..############..',
    '.##############.',
    '################',
    '####........####',
    '####........####',
    '.##..........##.',
  ];
  const ROCKET = [
    '....#....',
    '...###...',
    '..#####..',
    '..##.##..',
    '..#...#..',
    '..##.##..',
    '..#####..',
    '..#####..',
    '.#######.',
    '#########',
    '##.###.##',
    '#...#...#',
  ];
  const FLAME = [['..##.##..', '...###...', '....#....'], ['...###...', '....#....', '.........']];

  const say = (str) => ($('live').textContent = str);
  const battery = (level) => {
    lcd.rect(77, 0, 17, 8);
    lcd.rect(78, 1, 15, 6, 0);
    lcd.rect(94, 2, 1, 4);
    lcd.rect(79, 2, level > 0 ? Math.max(1, Math.round((level / 100) * 13)) : 0, 4);
  };
  const signal = () => {
    for (let i = 0; i < 4; i++) lcd.rect(1 + i * 3, 6 - i * 2, 2, 2 + i * 2);
  };
  // Always on top during a round: app %, bugs, battery (the usage limit).
  const meters = () => {
    lcd.text(`${game.progress}%`, 1, 0, { bold: true });
    lcd.sprite(BUG, 42, 0);
    lcd.text(String(game.bugs), 52, 0, { bold: true });
    if (game.boost) {
      lcd.sprite(game.boost.kind === 'coffee' ? CUP : CHIP, 60, 0);
      lcd.text(String(game.boost.left), 69, 0, { bold: true });
    }
    battery(game.limit);
    for (let x = 0; x < 96; x += 2) lcd.set(x, 8);
  };
  const foot = (label) => lcd.text(label, 48, metrics().foot, { bold: lcd.measure(label, true) <= WIDTH, align: 'center' });
  const arrows = (up, down) => {
    if (up) lcd.sprite(['..#..', '.###.', '#####'], rtl() ? 1 : 90, 56);
    if (down) lcd.sprite(['#####', '.###.', '..#..'], rtl() ? 1 : 90, 60);
  };
  // One line of running text, from the right edge in right-to-left languages.
  const row = (str, y, bold = false) => lcd.text(str, rtl() ? 95 : 1, y, { bold, align: rtl() ? 'right' : 'left' });
  // Keeps the sign in front of a number in right-to-left text.
  const number = (str) => (rtl() ? `\u2066${str}\u2069` : str);

  // ---------- Shake ----------
  const phone = $('phone');
  const shake = (kind) => {
    phone.classList.remove('shake', 'ringing');
    if (!kind) return;
    void phone.offsetWidth; // restart the animation
    phone.classList.add(kind);
  };
  phone.addEventListener('animationend', () => phone.classList.remove('shake'));

  // ---------- Screens ----------
  // A screen has draw(), and may have enter(), leave() and press(key).
  let game = null;
  let appIndex = 0;
  const app = () => text.apps[appIndex];
  let startedAt = 0;
  let screen = null;
  let timers = [];
  let toastUntil = 0;
  let toastText = () => '';
  let building = false; // true from the end of the intro until the round ends

  const after = (ms, fn) => timers.push(setTimeout(fn, ms));
  const every = (ms, fn) => timers.push(setInterval(fn, ms));
  const paint = () => {
    if (screen.ownDrawing) return screen.draw();
    lcd.clear();
    screen.draw();
    if (Date.now() < toastUntil) {
      lcd.rect(0, 53, 96, 11);
      lcd.text(toastText(), 48, Math.min(55, metrics().foot + 1), { bold: true, align: 'center', on: 0 });
    }
    lcd.flush();
  };
  const toast = (words, ms = 1100) => {
    toastText = words;
    toastUntil = Date.now() + ms;
    paint();
    setTimeout(paint, ms + 50);
  };
  const go = (next) => {
    screen?.leave?.();
    timers.forEach(clearTimeout);
    timers = [];
    screen = next;
    screen.enter?.();
    paint();
  };

  // Long text that streams in and scrolls. onNext runs on Navi once everything is shown.
  // message and label are functions, so they follow the current language.
  const reader = (message, { label = () => '', instant = false, top = meters, onNext = null, press = null, enter = null } = {}) => {
    let all, total, last;
    const layout = () => {
      all = message().split('\n').flatMap((part) => lcd.wrap(part, WIDTH));
      total = all.join('').length;
      last = Math.max(0, all.length - bodyLines());
    };
    layout();
    let shown = instant || calm.matches ? total : 0;
    let at = 0;
    const self = {
      enter() {
        say(`${message()} ${label()}`);
        enter?.();
        if (shown >= total) return;
        every(40, () => {
          if (shown >= total) return;
          shown += 2;
          paint();
        });
      },
      relayout() {
        layout();
        shown = total;
        at = Math.min(at, last);
      },
      draw() {
        top();
        let left = shown;
        const visible = all.map((line) => {
          let part = line.slice(0, Math.max(0, left));
          // Hindi and Arabic letters join up, so those stream in whole words.
          if (part.length < line.length && metrics().font && line.includes(' ')) part = part.slice(0, part.lastIndexOf(' ') + 1);
          left -= line.length;
          return part;
        });
        visible.slice(at, at + bodyLines()).forEach((line, i) => row(line, metrics().top + i * metrics().line));
        if (shown < total) return;
        arrows(at > 0, at < last);
        foot(at < last ? text.screen.more : label());
      },
      press(key) {
        const scroll = (by) => {
          at = Math.min(last, Math.max(0, at + by));
          paint();
        };
        if (key === 'up') return scroll(-1);
        if (key === 'down') return scroll(1);
        if (key === 'navi') {
          if (shown < total) {
            shown = total;
            return paint();
          }
          if (at < last) return scroll(bodyLines() - 1);
          return onNext?.();
        }
        press?.(key);
      },
    };
    return self;
  };

  // --- Start screen, where numbers can be dialed ---
  const SECRET = '7227';
  const idle = () => {
    let dialed = '';
    let blink = false;
    return {
      name: 'idle',
      canHold: true,
      enter() {
        game = null;
        building = false;
        dressBoosts();
        shake(null);
        say(`${text.screen.idleName}. ${text.screen.start}`);
        if (calm.matches) return;
        every(3600, () => {
          blink = true;
          paint();
          after(160, () => {
            blink = false;
            paint();
          });
        });
      },
      draw() {
        signal();
        battery(100);
        if (dialed) lcd.text(dialed, 48, 24, { bold: true, size: 2, align: 'center' });
        else {
          lcd.sprite(blink ? BLINK : ROBOT, 36, 12);
          lcd.text(text.screen.idleName, 48, 31, { bold: true, align: 'center' });
          lcd.text(text.screen.holdHint, 48, 42, { align: 'center' });
        }
        foot(text.screen.start);
      },
      press(key) {
        if (key === 'navi') return newGame();
        if (key === 'c') dialed = dialed.slice(0, -1);
        else if (/^[0-9*]$/.test(key)) dialed += key;
        if (dialed.endsWith(SECRET)) {
          sound.tune('secret');
          return go(snakeScreen());
        }
        if (dialed.length >= 7) {
          return go(reader(() => text.screen.badNumber, { label: () => text.screen.ok, top: signal, onNext: () => go(idle()), press: (k) => k === 'c' && go(idle()) }));
        }
        paint();
      },
    };
  };

  // --- Intro ---
  const newGame = () => {
    game = VCP.createGame();
    building = false;
    dressBoosts();
    appIndex = deal('apps', text.apps);
    startedAt = Date.now();
    if (tryOut()) return begin();
    intro(0);
  };
  // Adding #try-squash (or another kind) to the address starts a round at that mini game.
  const tryOut = () => VCP.minis[location.hash.replace('#try-', '')] && location.hash.replace('#try-', '');
  const begin = () => {
    building = true;
    resume = ready;
    if (tryOut()) return go(miniCard(tryOut(), () => go(ready())));
    go(ready());
  };
  const intro = (page) => {
    const lastPage = page === text.intro.length - 1;
    go(
      reader(() => fill(text.intro[page], { app: app() }), {
        label: () => (lastPage ? text.screen.go : text.screen.next),
        onNext: () => (lastPage ? begin() : intro(page + 1)),
        press: (key) => key === 'c' && (page ? intro(page - 1) : go(idle())),
      })
    );
  };

  // --- Playing: any screen that accepts prompts sends its keys here ---
  let resume = null; // reopens the last reply after status, help or "quit?"
  const play = (key) => {
    if (key === '9' && game.needsDeploy(Object.keys(VCP.minis))) {
      const again = resume;
      return go(miniCard('deploy', (won) => (won ? go(thinking('9')) : go(again())), () => go(again())));
    }
    if (/^[1-9]$/.test(key)) return go(thinking(key));
    if (key === '0') return go(status());
    if (key === '*') return go(help());
    if (key === 'c') return go(quit());
  };
  const ready = () => {
    resume = ready;
    return {
      open: true,
      enter: () => say(text.screen.prompt),
      draw() {
        meters();
        lcd.sprite(ROBOT, 36, 16);
        const name = capital(app());
        lcd.text(lcd.measure(name) > WIDTH ? text.screen.idleName : name, 48, 38, { align: 'center' });
        foot(text.screen.prompt);
      },
      press: play,
    };
  };

  const thinking = (key) => {
    const list = key === '8' ? 'thinkingSwarm' : key === '9' && game.canShip() ? 'thinkingShip' : 'thinking';
    const index = deal(list, text[list]);
    const words = () => text[list][index];
    let dots = 0;
    return {
      name: 'thinking',
      enter() {
        say(words());
        if (key === '8') {
          shake('shake');
          sound.vibrate([60, 40, 60, 40, 120]);
        }
        every(300, () => {
          dots = (dots + 1) % 4;
          paint();
        });
        after((key === '8' ? 3400 : 2300) + Math.random() * 900, () => {
          const result = game.request(key);
          dressBoosts(); // a boost may have just ended
          const call = game.takeCall();
          const show = () => go(reply(key, result));
          const mini = call ? null : game.takeMini(key, result.outcome, Object.keys(VCP.minis));
          if (call) go(ringing(call, show));
          else if (mini) go(miniCard(mini, show));
          else show();
        });
      },
      draw() {
        meters();
        if (key === '8') [6, 36, 66].forEach((x, i) => lcd.sprite((dots + i) % 2 ? ROBOT : BLINK, x, 14 + ((dots + i) % 2)));
        else lcd.sprite(dots === 3 ? BLINK : ROBOT, 36, 14);
        lcd.wrap(words(), WIDTH).forEach((line, i) => lcd.text(line, 48, 33 + i * metrics().line, { align: 'center' }));
        for (let i = 0; i < 3; i++) lcd.rect(40 + i * 7, 57, i < dots ? 3 : 1, i < dots ? 3 : 1);
      },
    };
  };

  const deltaLabel = ({ progress = 0, bugs = 0, limit = 0 }, withLimit = false) => {
    const sign = (n) => (n > 0 ? '+' : '') + n;
    const parts = [];
    if (progress) parts.push(number(`${sign(progress)}%`));
    if (bugs) parts.push(`${number(sign(bugs))} ${i18n.plural(bugs, text.screen.bugForms)}`);
    if (withLimit && limit && parts.length < 2) parts.push(`${number(sign(limit))} ${text.screen.limitShort}`);
    return parts.join(' ') || text.screen.noChange;
  };

  const reply = (key, { outcome, delta, charged }, instant = false) => {
    if (outcome === 'win') return ending();
    const list = () => (charged ? text.boosts.charge.lines : text.replies[key][outcome]);
    const index = deal(charged ? 'charge' : `${key} ${outcome}`, list());
    const progress = game.progress;
    const joke = () => fill(list()[index], { n: progress });
    const build = (again) => {
      const finish = () => go(ending());
      const page = reader(joke, {
        label: () => deltaLabel(delta),
        instant: again,
        enter() {
          if (again) return;
          const bad = delta.bugs >= 3 || ['worse', 'early', 'buggy'].includes(outcome) || game.over;
          sound.tune(bad ? 'bad' : charged ? 'charge' : 'reply');
          if (bad) {
            shake('shake');
            sound.vibrate([80, 50, 80]);
          }
        },
        onNext: () => game.over && finish(),
        press: (k) => (game.over ? finish() : play(k)),
      });
      page.name = 'reply';
      page.open = !game.over;
      return page;
    };
    resume = () => build(true);
    return build(instant);
  };

  // --- Boosts: the mug, the disk and the old keyboard on the desk ---
  const boostButtons = [...document.querySelectorAll('.boost')];
  const dressBoosts = () => {
    for (const el of boostButtons) {
      const kind = el.dataset.boost;
      const { title } = text.boosts[kind];
      el.title = title;
      el.setAttribute('aria-label', title);
      el.classList.toggle('spent', !!game?.used[kind]);
      el.classList.toggle('running', game?.boost?.kind === kind);
    }
    // The retirement note is stuck on only after the keyboard has done its last job.
    document.querySelector('.note').classList.toggle('stuck', !!game?.used.keyboard);
  };
  const boostLabel = (kind) => (kind === 'keyboard' ? deltaLabel(VCP.rules.keyboard) : text.boosts[kind].short);
  const boostMessage = (kind) => {
    const index = deal(kind, text.boosts[kind].lines);
    const page = reader(() => text.boosts[kind].lines[index], {
      label: () => boostLabel(kind),
      onNext: () => go(resume()),
      press: (key) => (key === 'c' ? go(resume()) : play(key)),
    });
    page.name = 'boost';
    page.open = true;
    return page;
  };
  const pressBoost = (el) => {
    const kind = el.dataset.boost;
    // Only while the app is being built, once per round, one at a time. Otherwise it just shakes.
    if (!building || !game.useBoost(kind)) {
      el.classList.remove('wobble');
      void el.offsetWidth;
      el.classList.add('wobble');
      sound.tune('clink');
      return;
    }
    dressBoosts();
    if (kind === 'keyboard') {
      el.classList.add('typing');
      sound.typing();
    } else sound.tune('boost');
    sound.vibrate([30, 40, 60]);
    if (screen.open) go(boostMessage(kind));
    else toast(() => boostLabel(kind), 1600); // the AI is thinking or the phone rings
  };
  for (const el of boostButtons) {
    el.addEventListener('mousedown', (e) => e.preventDefault()); // no focus, so no keyboard
    el.addEventListener('click', () => pressBoost(el));
    el.addEventListener('animationend', () => el.classList.remove('wobble', 'typing'));
  }

  // --- Mini games: a card that explains, the game, then the result ---
  const titleBar = (str) => {
    lcd.rect(0, 0, 96, metrics().top - 1);
    lcd.text(str, 48, metrics().font ? 0 : 1, { bold: lcd.measure(str, true) <= WIDTH, align: 'center', on: 0 });
  };
  // done(won) continues the round after the result; skip() is for C.
  const miniCard = (kind, done, skip = () => done(false)) => {
    const words = () => text.minis[kind];
    const page = reader(() => `${words().how}\n${text.minis.skip}`, {
      label: () => text.screen.start,
      instant: true,
      top: () => titleBar(words().title),
      enter: () => sound.tune('mini'),
      onNext: () => go(miniPlay(kind, done, skip)),
      press: (key) => key === 'c' && skip(),
    });
    page.name = 'miniCard';
    page.kind = kind;
    return page;
  };
  const miniPlay = (kind, done, skip) => {
    let finished = false;
    const finish = (score) => {
      if (finished) return;
      finished = true;
      const delta = game.endMini(kind, score);
      go(miniResult(kind, score, delta, done));
    };
    const mini = VCP.minis[kind]({ lcd, finish, words: () => text.minis[kind], hit: () => sound.tune('eat'), miss: () => sound.tune('clink') });
    const length = mini.seconds * 1000;
    let left = length;
    let last = 0;
    return {
      name: 'mini',
      kind,
      mini,
      enter() {
        last = Date.now();
        every(50, () => {
          const now = Date.now();
          const passed = Math.min(200, now - last); // a sleeping tab does not eat the time
          last = now;
          left -= passed;
          mini.tick?.(passed);
          if (finished) return;
          if (left <= 0) return finish(mini.timeUp());
          paint();
        });
      },
      draw() {
        lcd.rect(0, 0, Math.ceil((96 * left) / length), 2); // time left
        mini.draw();
      },
      press(key) {
        if (key === 'c' && !mini.anyKey) return skip();
        mini.press(key);
        if (!finished) paint();
      },
    };
  };
  const miniResult = (kind, score, delta, done) => {
    const won = kind === 'merge' ? score !== 'bad' : kind === 'deploy' || kind === 'standup' || kind === 'human' ? !!score : !!(delta.bugs || delta.limit || delta.progress);
    const line = () => (score === 'both' ? text.minis[kind].bothLine : won ? text.minis[kind].win : text.minis[kind].lose);
    const page = reader(line, {
      label: () => (delta.free ? text.minis.free : kind === 'deploy' && won ? text.screen.go : deltaLabel(delta, true)),
      top: () => titleBar(text.minis[kind].title),
      enter: () => sound.tune(won ? 'reply' : 'bad'),
      onNext: () => done(won),
      press: (key) => (key === 'c' || /^\d$/.test(key)) && done(won),
    });
    page.name = 'miniResult';
    page.delta = delta;
    return page;
  };

  // --- The list of mini games: hold the wide key when no round is running ---
  let chosen = 0;
  const miniMenu = () => {
    const kinds = Object.keys(VCP.minis);
    const rows = () => Math.floor((metrics().foot - metrics().top + 1) / metrics().line);
    const playChosen = () => {
      // A practice game: some bugs and half a battery, so every reward can show.
      game = Object.assign(VCP.createGame(), { bugs: 5, limit: 50 });
      go(miniCard(kinds[chosen], () => go(miniMenu())));
    };
    return {
      name: 'miniMenu',
      enter() {
        game = null;
        building = false;
        say(`${text.screen.minis}. ${kinds.map((kind, i) => `${i + 1}: ${text.minis[kind].title}`).join('. ')}`);
      },
      draw() {
        titleBar(text.screen.minis);
        lcd.rect(0, metrics().top - 2, 96, 1, 0); // keeps the highlighted first row apart
        const from = Math.min(Math.max(0, chosen - rows() + 2), Math.max(0, kinds.length - rows()));
        kinds.slice(from, from + rows()).forEach((kind, i) => {
          const y = metrics().top + i * metrics().line;
          const on = from + i === chosen ? 0 : 1;
          if (!on) lcd.rect(0, y - 1, 96, metrics().line);
          const x = rtl() ? 95 : 1;
          lcd.text(`${from + i + 1} ${text.minis[kind].title}`, x, y, { align: rtl() ? 'right' : 'left', on });
        });
        arrows(chosen > 0, chosen < kinds.length - 1);
        foot(text.screen.start);
      },
      press(key) {
        if (key === 'c') return go(idle());
        if (key === 'navi') return playChosen();
        if (key === 'up') chosen = Math.max(0, chosen - 1);
        if (key === 'down') chosen = Math.min(kinds.length - 1, chosen + 1);
        if (Number(key) >= 1 && Number(key) <= kinds.length) {
          chosen = Number(key) - 1;
          return playChosen();
        }
        paint();
      },
    };
  };
  const HOLD_MS = 2000;
  let hold = null; // { timer, from } while the wide key is down on a screen that allows it
  const startHold = () => {
    const from = screen;
    hold = {
      from,
      timer: setTimeout(() => {
        hold = null;
        if (screen !== from || !Object.keys(VCP.minis).length) return;
        sound.tune('mini');
        sound.vibrate(40);
        go(miniMenu());
      }, HOLD_MS),
    };
  };
  // A short press does the key's normal job; sliding off the key does nothing.
  const endHold = (onKey) => {
    if (!hold) return;
    const { from, timer } = hold;
    clearTimeout(timer);
    hold = null;
    if (onKey && screen === from) screen.press('navi');
  };

  // --- Incoming call ---
  const RING_MS = 20000; // then it counts as rejected
  const ringing = (kind, back) => {
    let tick = 0;
    const end = (accepted) => {
      const delta = game.endCall(kind, accepted);
      const index = deal('rejected', text.calls.rejected);
      const words = () => {
        const call = text.calls[kind];
        if (accepted) return delta.failed ? call.failed : call.answered;
        return call.rejected || text.calls.rejected[index];
      };
      const page = reader(words, {
        label: () => deltaLabel(delta, true),
        onNext: back,
        press: (key) => (key === 'c' || /^\d$/.test(key)) && back(),
      });
      page.name = 'call';
      go(page);
    };
    return {
      name: 'ringing',
      enter() {
        say(`${text.calls[kind].from} ${text.screen.calling}. ${text.screen.answer}. ${text.screen.reject}`);
        sound.startRing();
        shake('ringing');
        every(250, () => {
          tick++;
          paint();
        });
        after(RING_MS, () => end(false));
      },
      leave() {
        sound.stopRing();
        shake(null);
      },
      draw() {
        lcd.sprite(HANDSET, 40, 4 + (tick % 2));
        for (const [x, w] of [[33, 1], [62, 1], [30, 1], [65, 1]].slice(0, tick % 2 ? 4 : 2)) lcd.rect(x, 5, w, 6);
        lcd.text(text.calls[kind].from, 48, 16, { bold: true, align: 'center' });
        lcd.text(text.screen.calling, 48, 26, { align: 'center' });
        lcd.text(text.screen.reject, 48, 42, { align: 'center' });
        foot(text.screen.answer);
      },
      press(key) {
        if (key === 'navi') end(true);
        if (key === 'c') end(false);
      },
    };
  };

  // --- Status, help, quit ---
  const back = () => go(resume());
  const orPlay = (key) => (key === 'c' ? back() : play(key));

  const status = () => ({
    open: true,
    enter: () => say(`${text.screen.progress} ${game.progress}%. ${text.screen.bugs} ${game.bugs}/${VCP.rules.maxBugs}. ${text.screen.limit} ${game.limit}%.`),
    draw() {
      const rows = [
        [text.screen.progress, `${game.progress}%`, game.progress / 100],
        [text.screen.bugs, `${game.bugs}/${VCP.rules.maxBugs}`, game.bugs / VCP.rules.maxBugs],
        [text.screen.limit, `${game.limit}%`, game.limit / 100],
      ];
      rows.forEach(([name, value, part], i) => {
        const y = i * 18;
        const width = Math.round(92 * part);
        row(name, y);
        lcd.text(value, rtl() ? 1 : 95, y, { bold: true, align: rtl() ? 'left' : 'right' });
        lcd.rect(1, y + metrics().line, 94, 5);
        lcd.rect(2, y + metrics().line + 1, 92, 3, 0);
        lcd.rect(rtl() ? 94 - width : 2, y + metrics().line + 1, width, 3);
      });
      foot(text.screen.ok);
    },
    press: (key) => (key === 'navi' ? back() : orPlay(key)),
  });

  const help = () => {
    let list, page, last;
    const layout = () => {
      list = lcd.wrap(text.screen.help, 88);
      for (const [key, effect] of Object.entries(text.effects)) {
        list.push({ heading: `${key} ${text.keys[key]}` }, ...lcd.wrap(effect, 88));
      }
      for (const key of ['0', '#']) list.push({ heading: `${key} ${text.keys[key]}` });
      for (const { title } of Object.values(text.boosts)) list.push(...lcd.wrap(title, 88));
      page = Math.floor((metrics().foot + 1) / metrics().line);
      last = list.length - page;
    };
    layout();
    let at = 0;
    const scroll = (by) => {
      at = Math.min(last, Math.max(0, at + by));
      paint();
    };
    return {
      open: true,
      relayout() {
        layout();
        at = Math.min(at, last);
      },
      enter: () => say(`${text.screen.help} ${Object.entries(text.effects).map(([k, e]) => `${k}, ${text.keys[k]}: ${e}.`).join(' ')}`),
      draw() {
        list.slice(at, at + page).forEach((line, i) =>
          line.heading ? row(line.heading, i * metrics().line, lcd.measure(line.heading, true) <= WIDTH) : row(line, i * metrics().line)
        );
        arrows(at > 0, at < last);
        foot(at < last ? text.screen.more : text.screen.ok);
      },
      press(key) {
        if (key === 'up') return scroll(-2);
        if (key === 'down') return scroll(2);
        if (key === 'navi') return at < last ? scroll(page - 1) : back();
        if (key === '*') return back();
        orPlay(key);
      },
    };
  };

  const quit = () =>
    reader(() => text.screen.quit, {
      label: () => text.screen.quitYes,
      instant: true,
      onNext: () => go(idle()),
      press: orPlay,
    });

  // --- The end ---
  const ending = () => {
    building = false;
    const kind = game.over;
    const seconds = Math.round((Date.now() - startedAt) / 1000);
    const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    const index = deal(`over ${kind}`, text.over[kind].lines);
    const requests = game.requests;
    const story = () => `${capital(fill(text.over[kind].lines[index], { app: app() }))}\n${fill(text.over.stats, { n: requests, time })}`;
    const won = kind === 'win';
    let tick = 0;
    const result = () => {
      const page = reader(story, {
        label: () => text.screen.again,
        top: () => {
          lcd.rect(0, 0, 96, metrics().top - 1);
          lcd.text(text.over[kind].title, 48, metrics().font ? 0 : 1, { bold: true, align: 'center', on: 0 });
        },
        onNext: newGame,
        press: (key) => key === 'c' && go(idle()),
      });
      page.name = 'over';
      page.canHold = true;
      return page;
    };
    return {
      name: 'ending',
      enter() {
        say(text.over[kind].title);
        sound.tune(won ? 'win' : 'lose');
        shake('shake');
        sound.vibrate(won ? [60, 60, 60, 60, 200] : [300, 100, 300]);
        every(120, () => {
          tick++;
          paint();
        });
        after(2600, () => go(result()));
      },
      draw() {
        if (won) {
          const y = 34 - Math.round((tick * tick) / 6);
          lcd.sprite(ROCKET, 43, y);
          lcd.sprite(FLAME[tick % 2], 43, y + 12);
          foot(text.over[kind].title);
          return;
        }
        const flash = kind === 'bugs' && tick % 4 < 2;
        if (kind === 'bugs') {
          for (let i = 0; i < 10; i++) lcd.sprite(BUG, 4 + ((i * 37 + tick * (i % 2 ? 2 : -2) + 960) % 86), 2 + (i % 5) * 7);
        } else {
          lcd.rect(28, 12, 38, 20);
          lcd.rect(30, 14, 34, 16, 0);
          lcd.rect(66, 18, 3, 8);
          if (tick % 6 < 3) lcd.rect(32, 16, 3, 12);
        }
        if (flash) lcd.rect(0, 42, 96, 11);
        lcd.text(text.over[kind].title, 48, 44, { bold: true, align: 'center', on: flash ? 0 : 1 });
      },
    };
  };

  // --- Snake ---
  let best = 0;
  const snakeScreen = () => {
    const snake = VCP.createSnake({
      lcd,
      onEat: () => sound.tune('eat'),
      onOver: (score) => {
        best = Math.max(best, score);
        go(snakeOver(score));
      },
    });
    return {
      name: 'snake',
      ownDrawing: true,
      snake,
      enter() {
        say(`${text.snake.title}. ${text.snake.steer}`);
        snake.start();
      },
      leave: snake.stop,
      draw: snake.draw,
      press: (key) => (key === 'c' ? go(idle()) : snake.steer(key)),
    };
  };
  const snakeOver = (score) => ({
    name: 'snakeOver',
    canHold: true,
    enter() {
      say(`${text.snake.over}. ${fill(text.snake.score, { n: score })}`);
      sound.tune('lose');
      shake('shake');
      sound.vibrate([200, 80, 200]);
    },
    draw() {
      lcd.text(text.snake.over, 48, 8, { bold: true, align: 'center' });
      lcd.text(fill(text.snake.score, { n: score }), 48, 23, { bold: true, align: 'center' });
      lcd.text(fill(text.snake.best, { n: best }), 48, 34, { align: 'center' });
      foot(text.screen.again);
    },
    press(key) {
      if (key === 'navi') go(snakeScreen());
      if (key === 'c') go(idle());
    },
  });

  // ---------- Keys ----------
  const keysOnPhone = VCP.createPhone({
    navrow: $('navrow'),
    keypad: $('keypad'),
    onPress(key) {
      if (key === '#') {
        const muted = sound.toggleMute();
        if (!muted) sound.key(key);
        say(muted ? text.screen.soundOff : text.screen.soundOn);
        toast(() => (sound.muted ? text.screen.soundOff : text.screen.soundOn));
        return;
      }
      if (screen.name !== 'snake') sound.key(key);
      if (key === 'navi' && screen.canHold) return startHold();
      screen.press?.(key);
    },
    onRelease: (key, onKey) => key === 'navi' && endHold(onKey),
  });

  go(idle());

  // ---------- Language ----------
  const setLanguage = async (code) => {
    try {
      await i18n.use(code);
    } catch {
      return false; // the file did not load: stay with the current language
    }
    text = VCP.text;
    dressDesk();
    dressBoosts();
    keysOnPhone.label();
    screen?.relayout?.();
    screen && paint();
    volume.refresh();
    return true;
  };
  dressDesk();
  keysOnPhone.label();
  const volume = VCP.createVolume({ root: $('volume'), sound });
  VCP.createLanguageMenu({ root: $('language'), onPick: setLanguage });

  // Read-only view for tests.
  VCP.inspect = () => ({ screen: screen.name, game: game && { ...game }, snake: screen.snake?.state(), ringing: sound.ringing, volume: sound.volume, chosen, muted: sound.muted, language: i18n.current.code, building, kind: screen.kind, mini: screen.mini?.state(), delta: screen.delta });
};

VCP.i18n
  .use(VCP.i18n.preferred())
  .catch(() => VCP.i18n.use('en'))
  .then(start);
