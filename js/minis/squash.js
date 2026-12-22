// Bug squash: bugs pop up in a 3 x 3 grid that matches keys 1 to 9.
VCP.minis.squash = ({ lcd, finish, hit, miss }) => {
  const { BUG, double, pick } = VCP.miniArt;
  const GOAL = 9; // three squashed bugs remove one real bug
  const cells = Array(9).fill(0); // milliseconds a bug stays up
  const splats = Array(9).fill(0);
  const big = double(BUG);
  let next = 300;
  let squashed = 0;
  return {
    seconds: 12,
    tick(ms) {
      for (let i = 0; i < 9; i++) {
        cells[i] = Math.max(0, cells[i] - ms);
        splats[i] = Math.max(0, splats[i] - ms);
      }
      next -= ms;
      if (next > 0) return;
      const free = cells.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
      cells[pick(free)] = 1400;
      next = 720;
    },
    press(key) {
      const i = Number(key) - 1;
      if (!(i >= 0)) return;
      if (!cells[i]) return miss();
      cells[i] = 0;
      splats[i] = 250;
      squashed++;
      hit();
      if (squashed >= GOAL) finish(1);
    },
    draw() {
      for (let i = 0; i < 9; i++) {
        const x = (i % 3) * 32;
        const y = 4 + Math.floor(i / 3) * 20;
        lcd.text(String(i + 1), x + 2, y + 6);
        if (cells[i]) lcd.sprite(big, x + 12, y + 2);
        else if (splats[i]) lcd.sprite(['#..#..#.#', '.#.....#.', '...#.#...', '#.......#', '...#.#...', '.#.....#.', '#..#..#.#'], x + 14, y + 6);
        else for (let d = 0; d < 14; d += 2) lcd.set(x + 12 + d, y + 16);
      }
      for (let i = 0; i < GOAL; i++) lcd.rect(1 + i * 10.5 | 0, 62, i < squashed ? 8 : 1, 2);
    },
    timeUp: () => squashed / GOAL,
    state: () => ({ up: cells.map((v, i) => (v ? i + 1 : 0)).filter(Boolean), squashed }),
  };
};
