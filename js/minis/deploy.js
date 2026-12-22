// Friday deploy: stop the sliding marker inside the safe zone with the wide key.
VCP.minis.deploy = ({ lcd, finish, words }) => {
  const WIDTH = 90;
  const ZONE = 20;
  const zone = 25 + Math.floor(Math.random() * (WIDTH - ZONE - 25));
  let at = 0;
  let way = 1;
  return {
    seconds: 12,
    tick(ms) {
      at += way * ms * 0.062;
      if (at >= WIDTH - 1) [at, way] = [WIDTH - 1, -1];
      if (at <= 0) [at, way] = [0, 1];
    },
    press: (key) => key === 'navi' && finish(at >= zone && at <= zone + ZONE ? 1 : 0),
    draw() {
      lcd.text(words().title, 48, 7, { bold: lcd.measure(words().title, true) <= 94, align: 'center' });
      lcd.rect(2, 28, WIDTH + 2, 12);
      lcd.rect(3, 29, WIDTH, 10, 0);
      for (let y = 29; y < 39; y++) for (let x = zone; x < zone + ZONE; x++) if ((x + y) % 2) lcd.set(3 + x, y);
      const x = 3 + Math.round(at);
      lcd.rect(x - 1, 24, 3, 20, 0);
      lcd.rect(x, 24, 1, 20);
      lcd.sprite(['#####', '.###.', '..#..'], x - 2, 21);
      lcd.text(words().go, 48, VCP.i18n.current.screen.foot - 3, { bold: true, align: 'center' });
    },
    timeUp: () => 0,
    state: () => ({ at, zone, width: ZONE }),
  };
};
