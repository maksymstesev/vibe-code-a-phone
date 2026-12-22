// The hidden Snake. Draws on the LCD and reports back; main.js opens and closes it.
window.VCP = window.VCP || {};

VCP.createSnake = ({ lcd, onEat, onOver }) => {
  const COLS = 23;
  const ROWS = 13;
  const CELL = 4;
  const LEFT = 2;
  const TOP = 11;
  const DIRS = { 2: [0, -1], 8: [0, 1], 4: [-1, 0], 6: [1, 0] };

  let body, dir, turns, food, grow, score, timer, running;

  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const placeFood = () => {
    const free = [];
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) if (!body.some((p) => same(p, [x, y]))) free.push([x, y]);
    }
    return free[Math.floor(Math.random() * free.length)] || null;
  };

  const draw = () => {
    const { text } = VCP;
    const lineHeight = VCP.i18n.current.screen.line;
    lcd.clear();
    const rtl = VCP.i18n.current.dir === 'rtl';
    lcd.text(text.snake.score.replace('{n}', score), rtl ? 95 : 1, lineHeight > 9 ? -1 : 0, { bold: true, align: rtl ? 'right' : 'left' });
    lcd.rect(0, 9, 96, 55);
    lcd.rect(1, 10, 94, 53, 0);
    if (!running) {
      lcd.text(text.snake.title, 48, 15, { bold: true, align: 'center' });
      text.snake.steer.split('\n').forEach((line, i) => lcd.text(line, 48, 41 + i * lineHeight, { align: 'center' }));
    }
    const at = ([x, y]) => [LEFT + x * CELL, TOP + y * CELL];
    body.forEach((p, i) => {
      const [x, y] = at(p);
      lcd.rect(x, y, 3, 3);
      const next = body[i + 1]; // join the segments so it reads as one snake
      if (next) lcd.rect(x + (next[0] - p[0] > 0 ? 3 : next[0] - p[0] < 0 ? -1 : 0), y + (next[1] - p[1] > 0 ? 3 : next[1] - p[1] < 0 ? -1 : 0), next[0] !== p[0] ? 1 : 3, next[1] !== p[1] ? 1 : 3);
    });
    if (food) {
      const [x, y] = at(food);
      lcd.sprite(['.#.', '#.#', '.#.'], x, y);
    }
    lcd.flush();
  };

  const step = () => {
    dir = turns.shift() || dir;
    const head = [body[0][0] + dir[0], body[0][1] + dir[1]];
    const tail = grow ? body : body.slice(0, -1); // the tail moves out of the way
    const hit = head[0] < 0 || head[1] < 0 || head[0] >= COLS || head[1] >= ROWS || tail.some((p) => same(p, head));
    if (hit) return onOver(score);
    body.unshift(head);
    if (grow) grow--;
    else body.pop();
    if (food && same(head, food)) {
      score++;
      grow++;
      food = placeFood();
      onEat();
    }
    draw();
    timer = setTimeout(step, Math.max(95, 210 - score * 5));
  };

  return {
    draw,
    start() {
      clearTimeout(timer);
      body = [[12, 5], [11, 5], [10, 5], [9, 5]];
      dir = [1, 0];
      turns = [];
      grow = 0;
      score = 0;
      running = false;
      food = [17, 5];
      draw();
    },
    // Steering starts the snake. Up to two turns are remembered, so quick corners work.
    steer(key) {
      const want = DIRS[key];
      if (!want) return;
      const last = turns[turns.length - 1] || dir;
      const reverse = want[0] === -last[0] && want[1] === -last[1];
      if (!reverse && !same(want, last) && turns.length < 2) turns.push(want);
      if (!running && !reverse) {
        running = true;
        step();
      }
    },
    stop: () => clearTimeout(timer),
    state: () => ({ body: body.map((p) => [...p]), dir, food, score, running }),
  };
};
