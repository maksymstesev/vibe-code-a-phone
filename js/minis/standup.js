// Stand-up meeting: the agents beg for a key press. Touch nothing.
VCP.minis.standup = ({ lcd, finish, words }) => {
  const { BOT, double } = VCP.miniArt;
  const big = double(BOT);
  let time = 0;
  return {
    seconds: 10,
    anyKey: true, // even C counts as touching
    tick: (ms) => (time += ms),
    press: () => finish(0),
    draw() {
      const { begs } = words();
      const turn = Math.floor(time / 2000) % begs.length;
      [8, 41, 74].forEach((x, i) => lcd.sprite(big, x, 8 - (i === turn % 3 && time % 400 < 200 ? 2 : 0)));
      const { line } = VCP.i18n.current.screen;
      lcd.wrap(begs[turn], 92).forEach((part, i) => lcd.text(part, 48, 28 + i * line, { align: 'center' }));
      lcd.text(String(Math.max(0, Math.ceil((10000 - time) / 1000))), 48, 54, { bold: true, align: 'center' });
    },
    timeUp: () => 1,
    state: () => ({ time }),
  };
};
