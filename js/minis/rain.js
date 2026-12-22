// Token rain: move with 4 and 6 to catch the falling tokens.
VCP.minis.rain = ({ lcd, finish, hit }) => {
  const LANES = 8;
  const TOTAL = 12;
  const NEEDED = 10; // every token is worth 1% of the limit, up to 10
  const { TOKEN } = VCP.miniArt;
  let lane = 3;
  let drops = []; // { lane, y }
  let dropped = 0;
  let caught = 0;
  let next = 200;
  let from = 3;
  return {
    seconds: 14,
    tick(ms) {
      next -= ms;
      if (next <= 0 && dropped < TOTAL) {
        // never further away than a player can move in time
        from = Math.max(0, Math.min(LANES - 1, from + Math.floor(Math.random() * 5) - 2));
        drops.push({ lane: from, y: 2 });
        dropped++;
        next = 880;
      }
      for (const drop of drops) drop.y += ms * 0.024;
      drops = drops.filter((drop) => {
        if (drop.y < 52) return true;
        if (drop.lane === lane) {
          caught++;
          hit();
          return false;
        }
        return drop.y < 60;
      });
      if (dropped === TOTAL && !drops.length) finish(Math.min(1, caught / NEEDED));
    },
    press(key) {
      if (key === '4') lane = Math.max(0, lane - 1);
      if (key === '6') lane = Math.min(LANES - 1, lane + 1);
    },
    draw() {
      for (const drop of drops) lcd.sprite(TOKEN, drop.lane * 12 + 3, Math.round(drop.y));
      const x = lane * 12;
      lcd.sprite(['#..........#', '##........##', '.##########.', '..########..'], x, 58);
      lcd.text(`${caught}`, 94, 4, { bold: true, align: 'right' });
    },
    timeUp: () => Math.min(1, caught / NEEDED),
    state: () => ({ lane, caught, drops: drops.map((d) => ({ ...d })) }),
  };
};
