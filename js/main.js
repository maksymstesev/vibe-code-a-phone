// Wires the page together: the desk, then one small screen for each state of the phone.
{
  const { text, font, sound } = VCP;
  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const fill = (str, values) => str.replace(/\{(\w+)\}/g, (_, name) => values[name]);
  const capital = (str) => str[0].toUpperCase() + str.slice(1);

  // Deals every line of a list once before repeating any.
  const decks = new Map();
  const deal = (list) => {
    let deck = decks.get(list);
    if (!deck?.length) {
      deck = [...list];
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      decks.set(list, deck);
    }
    return deck.pop();
  };

  // ---------- Desk: title, note, card ----------
  for (const el of document.querySelectorAll('[data-text]')) el.textContent = text.page[el.dataset.text];

  // The title is set in the phone's own pixel font.
  const title = $('title');
  title.setAttribute('aria-label', text.page.title.join(''));
  const TITLE_LINE = 10;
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

  // ---------- Drawing helpers ----------
  const lcd = VCP.createLcd($('lcd'));
  const LINE = 9;
  const BODY_TOP = 10;
  const BODY_LINES = 5;
  const FOOT = 56;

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
    battery(game.limit);
    for (let x = 0; x < 96; x += 2) lcd.set(x, 8);
  };
  const foot = (label) => lcd.text(label, 48, FOOT, { bold: true, align: 'center' });
  const arrows = (up, down) => {
    if (up) lcd.sprite(['..#..', '.###.', '#####'], 90, FOOT);
    if (down) lcd.sprite(['#####', '.###.', '..#..'], 90, FOOT + 4);
  };
  const lines = (list, top = BODY_TOP) => list.forEach((line, i) => lcd.text(line, 1, top + i * LINE));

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
  let app = '';
  let startedAt = 0;
  let screen = null;
  let timers = [];
  let toastUntil = 0;

  const after = (ms, fn) => timers.push(setTimeout(fn, ms));
  const every = (ms, fn) => timers.push(setInterval(fn, ms));
  const paint = () => {
    if (screen.ownDrawing) return screen.draw();
    lcd.clear();
    screen.draw();
    if (Date.now() < toastUntil) {
      lcd.rect(0, FOOT - 2, 96, 10);
      lcd.text(sound.muted ? text.screen.soundOff : text.screen.soundOn, 48, FOOT - 1, { bold: true, align: 'center', on: 0 });
    }
    lcd.flush();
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
  const reader = (message, { label = '', instant = false, top = meters, onNext = null, press = null, enter = null } = {}) => {
    const all = message.split('\n').flatMap((part) => font.wrap(part, 94));
    const total = all.join('').length;
    const last = Math.max(0, all.length - BODY_LINES);
    let shown = instant || calm.matches ? total : 0;
    let at = 0;
    const self = {
      enter() {
        say(message + (label ? ' ' + label : ''));
        enter?.();
        if (shown >= total) return;
        every(40, () => {
          if (shown >= total) return;
          shown += 2;
          paint();
        });
      },
      draw() {
        top();
        let left = shown;
        const visible = all.map((line) => {
          const part = line.slice(0, Math.max(0, left));
          left -= line.length;
          return part;
        });
        lines(visible.slice(at, at + BODY_LINES));
        if (shown < total) return;
        arrows(at > 0, at < last);
        foot(at < last ? text.screen.more : label);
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
          if (at < last) return scroll(BODY_LINES - 1);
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
      enter() {
        game = null;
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
          lcd.sprite(blink ? BLINK : ROBOT, 36, 13);
          lcd.text(text.screen.idleName, 48, 34, { bold: true, align: 'center' });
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
          return go(reader(text.screen.badNumber, { label: text.screen.ok, top: signal, onNext: () => go(idle()), press: (k) => k === 'c' && go(idle()) }));
        }
        paint();
      },
    };
  };

  // --- Intro ---
  const newGame = () => {
    game = VCP.createGame();
    app = deal(text.apps);
    startedAt = Date.now();
    intro(0);
  };
  const intro = (page) => {
    const lastPage = page === text.intro.length - 1;
    go(
      reader(fill(text.intro[page], { app }), {
        label: lastPage ? text.screen.go : text.screen.next,
        onNext: () => (lastPage ? go(ready()) : intro(page + 1)),
        press: (key) => key === 'c' && (page ? intro(page - 1) : go(idle())),
      })
    );
  };

  // --- Playing: any screen that accepts prompts sends its keys here ---
  let resume = null; // reopens the last reply after status, help or "quit?"
  const play = (key) => {
    if (/^[1-9]$/.test(key)) return go(thinking(key));
    if (key === '0') return go(status());
    if (key === '*') return go(help());
    if (key === 'c') return go(quit());
  };
  const ready = () => {
    resume = ready;
    return {
      enter: () => say(text.screen.prompt),
      draw() {
        meters();
        lcd.sprite(ROBOT, 36, 16);
        lcd.text(capital(app).length > 20 ? text.screen.idleName : capital(app), 48, 38, { align: 'center' });
        foot(text.screen.prompt);
      },
      press: play,
    };
  };

  const thinking = (key) => {
    const list = key === '8' ? text.thinkingSwarm : key === '9' && game.canShip() ? text.thinkingShip : text.thinking;
    const words = font.wrap(deal(list), 94);
    let dots = 0;
    return {
      name: 'thinking',
      enter() {
        say(words.join(' '));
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
          const call = game.takeCall();
          const show = () => go(reply(key, result));
          if (call) go(ringing(call, show));
          else show();
        });
      },
      draw() {
        meters();
        if (key === '8') [6, 36, 66].forEach((x, i) => lcd.sprite((dots + i) % 2 ? ROBOT : BLINK, x, 14 + ((dots + i) % 2)));
        else lcd.sprite(dots === 3 ? BLINK : ROBOT, 36, 14);
        words.forEach((line, i) => lcd.text(line, 48, 34 + i * LINE, { align: 'center' }));
        for (let i = 0; i < 3; i++) lcd.rect(40 + i * 7, 57, i < dots ? 3 : 1, i < dots ? 3 : 1);
      },
    };
  };

  const deltaLabel = ({ progress, bugs, limit }, withLimit = false) => {
    const sign = (n) => (n > 0 ? '+' : '') + n;
    const parts = [];
    if (progress) parts.push(`${sign(progress)}%`);
    if (bugs) parts.push(`${sign(bugs)} ${Math.abs(bugs) === 1 ? text.screen.bug : text.screen.bugPlural}`);
    if (withLimit && limit && parts.length < 2) parts.push(`${sign(limit)} ${text.screen.limitShort}`);
    return parts.join(' ') || text.screen.noChange;
  };

  const reply = (key, { outcome, delta }, instant = false) => {
    if (outcome === 'win') return ending();
    const joke = fill(deal(text.replies[key][outcome]), { n: game.progress });
    const build = (again) => {
      const finish = () => go(ending());
      const page = reader(joke, {
        label: deltaLabel(delta),
        instant: again,
        enter() {
          if (again) return;
          const bad = delta.bugs >= 3 || ['worse', 'early', 'buggy'].includes(outcome) || game.over;
          sound.tune(bad ? 'bad' : 'reply');
          if (bad) {
            shake('shake');
            sound.vibrate([80, 50, 80]);
          }
        },
        onNext: () => game.over && finish(),
        press: (k) => (game.over ? finish() : play(k)),
      });
      page.name = 'reply';
      return page;
    };
    resume = () => build(true);
    return build(instant);
  };

  // --- Incoming call ---
  const RING_MS = 20000; // then it counts as rejected
  const ringing = (kind, back) => {
    const { from, answered } = text.calls[kind];
    let tick = 0;
    const end = (accepted) => {
      const delta = game.endCall(kind, accepted);
      const page = reader(accepted ? answered : deal(text.calls.rejected), {
        label: deltaLabel(delta, true),
        onNext: back,
        press: (key) => (key === 'c' || /^\d$/.test(key)) && back(),
      });
      page.name = 'call';
      go(page);
    };
    return {
      name: 'ringing',
      enter() {
        say(`${from} ${text.screen.calling}. ${text.screen.answer}. ${text.screen.reject}`);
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
        lcd.text(from, 48, 16, { bold: true, size: 1, align: 'center' });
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
    enter: () => say(`${text.screen.progress} ${game.progress}%. ${text.screen.bugs} ${game.bugs}/${VCP.rules.maxBugs}. ${text.screen.limit} ${game.limit}%.`),
    draw() {
      const rows = [
        [text.screen.progress, `${game.progress}%`, game.progress / 100],
        [text.screen.bugs, `${game.bugs}/${VCP.rules.maxBugs}`, game.bugs / VCP.rules.maxBugs],
        [text.screen.limit, `${game.limit}%`, game.limit / 100],
      ];
      rows.forEach(([name, value, part], i) => {
        const y = i * 18;
        lcd.text(name, 1, y);
        lcd.text(value, 95, y, { bold: true, align: 'right' });
        lcd.rect(1, y + 9, 94, 5);
        lcd.rect(2, y + 10, 92, 3, 0);
        lcd.rect(2, y + 10, Math.round(92 * part), 3);
      });
      foot(text.screen.ok);
    },
    press: (key) => (key === 'navi' ? back() : orPlay(key)),
  });

  const help = () => {
    const list = [...font.wrap(text.screen.help, 88)];
    for (const [key, effect] of Object.entries(text.effects)) {
      list.push({ heading: `${key} ${text.keys[key]}` }, ...font.wrap(effect, 88));
    }
    for (const key of ['0', '#']) list.push({ heading: `${key} ${text.keys[key]}` });
    const page = 6;
    const last = list.length - page;
    let at = 0;
    const scroll = (by) => {
      at = Math.min(last, Math.max(0, at + by));
      paint();
    };
    return {
      enter: () => say(`${text.screen.help} ${Object.entries(text.effects).map(([k, e]) => `${k}, ${text.keys[k]}: ${e}.`).join(' ')}`),
      draw() {
        list.slice(at, at + page).forEach((line, i) =>
          line.heading ? lcd.text(line.heading, 1, i * LINE, { bold: true }) : lcd.text(line, 1, i * LINE)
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
    reader(text.screen.quit, {
      label: text.screen.quitYes,
      instant: true,
      onNext: () => go(idle()),
      press: orPlay,
    });

  // --- The end ---
  const ending = () => {
    const kind = game.over;
    const seconds = Math.round((Date.now() - startedAt) / 1000);
    const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    const stats = fill(text.over.stats, { n: game.requests, time });
    const story = capital(fill(deal(text.over[kind].lines), { app }));
    const won = kind === 'win';
    let tick = 0;
    const result = () => {
      const page = reader(`${story}\n${stats}`, {
        label: text.screen.again,
        top: () => {
          lcd.rect(0, 0, 96, 9);
          lcd.text(text.over[kind].title, 48, 1, { bold: true, align: 'center', on: 0 });
        },
        onNext: newGame,
        press: (key) => key === 'c' && go(idle()),
      });
      page.name = 'over';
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
      draw() {},
      press: (key) => (key === 'c' ? go(idle()) : snake.steer(key)),
    };
  };
  const snakeOver = (score) => ({
    name: 'snakeOver',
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
  VCP.createPhone({
    navrow: $('navrow'),
    keypad: $('keypad'),
    onPress(key) {
      if (key === '#') {
        const muted = sound.toggleMute();
        if (!muted) sound.key(key);
        say(muted ? text.screen.soundOff : text.screen.soundOn);
        toastUntil = Date.now() + 1100;
        paint();
        setTimeout(paint, 1150);
        return;
      }
      if (screen.name !== 'snake') sound.key(key);
      screen.press?.(key);
    },
  });

  go(idle());

  // Read-only view for tests.
  VCP.inspect = () => ({ screen: screen.name, game: game && { ...game }, snake: screen.snake?.state(), ringing: sound.ringing, muted: sound.muted });
}
