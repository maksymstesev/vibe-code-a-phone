// The secret code, steering, food, collisions and the way out.
const { open, check, run } = require('./helpers');
run(async () => {
  const t = await open();
  const code = async () => { for (const k of '7227') await t.press(k); };
  await t.press('7'); await t.press('2'); await t.shot('dial'); await t.press('c'); await t.press('c');
  await code();
  check('7-2-2-7 opens Snake', (await t.see()).screen === 'snake');
  await t.shot('snake-start');
  const inkIn = (top, bottom) => t.page.evaluate(([a, b]) => {
    const c = document.querySelector('#lcd');
    const d = c.getContext('2d').getImageData(c.width * 0.15, c.height * a, c.width * 0.7, c.height * (b - a)).data;
    return d.filter((v, i) => i % 4 === 3 && v > 200).length;
  }, [top, bottom]);
  check('the start screen explains steering', (await inkIn(0.64, 0.95)) > 100);
  await t.wait(3000);
  check('it waits for the first steer', !(await t.see()).snake.running);
  await t.press('6');
  // Chase food: go to its column, then its row, never reversing.
  const key = { '0,-1': '2', '0,1': '8', '-1,0': '4', '1,0': '6' };
  let top = { score: 0, body: [] };
  for (let i = 0; i < 260; i++) {
    const { screen, snake } = await t.see();
    if (screen !== 'snake') break;
    top = snake;
    if (snake.score >= 6) break;
    const [hx, hy] = snake.body[0];
    const d = [Math.sign(snake.food[0] - hx), Math.sign(snake.food[1] - hy)];
    let want = d[0] ? [d[0], 0] : [0, d[1]];
    if (want[0] === -snake.dir[0] && want[1] === -snake.dir[1]) want = snake.dir[0] ? [0, hy > 6 ? -1 : 1] : [hx > 11 ? -1 : 1, 0];
    if (want + '' !== snake.dir + '') await t.press(key[want]);
    await t.wait(110);
  }
  check('food grows the snake', top.score >= 1 && top.body.length >= 3 + top.score, `score ${top.score}, length ${top.body.length}`);
  await t.shot('snake-play');
  await t.wait(8000);
  check('a wall ends it', (await t.see()).screen === 'snakeOver');
  await t.shot('snake-over');
  await t.press('navi');
  for (const [k, axis, sign] of [['2', 1, -1], ['8', 1, 1]]) {
    const a = (await t.see()).snake.body[0]; await t.press(k); const b = (await t.see()).snake.body[0];
    check(`${k} steers`, Math.sign(b[axis] - a[axis]) === sign);
    await t.press('c'); check('C returns to the start screen', (await t.see()).screen === 'idle'); await code();
  }
  await t.press('c');
  await t.press('navi');
  for (let i = 0; i < 3; i++) { await t.wait(6000); await t.press('navi'); }
  await t.press('7'); await t.press('2'); await t.press('2'); await t.press('7'); await t.wait(200);
  check('the code does nothing during a round', (await t.see()).screen === 'thinking');
  check('no page errors', !t.errors.length, t.errors.join());
  await t.browser.close();
});
