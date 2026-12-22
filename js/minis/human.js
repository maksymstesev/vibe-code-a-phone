// Prove you are human: mark every square with a bug, then confirm with the wide key.
VCP.minis.human = ({ lcd, finish, words, hit }) => {
  const { BUG, BOT, HEART, MUG, FLAG, KEY, pick } = VCP.miniArt;
  const order = [...Array(9).keys()].sort(() => Math.random() - 0.5);
  const bugs = new Set(order.slice(0, 3 + Math.floor(Math.random() * 2)));
  const pictures = [...Array(9).keys()].map((i) => (bugs.has(i) ? BUG : pick([BOT, HEART, MUG, FLAG, KEY])));
  const marked = new Set();
  const right = () => marked.size === bugs.size && [...bugs].every((i) => marked.has(i));
  return {
    seconds: 15,
    press(key) {
      const i = Number(key) - 1;
      if (i >= 0) {
        if (!marked.delete(i)) marked.add(i);
        hit();
      }
      if (key === 'navi') finish(right() ? 1 : 0);
    },
    draw() {
      const high = VCP.i18n.current.screen.line > 9;
      lcd.text(words().ask, 48, high ? 2 : 4, { align: 'center' });
      pictures.forEach((rows, i) => {
        const x = 9 + (i % 3) * 27;
        const y = 14 + Math.floor(i / 3) * 17;
        const on = marked.has(i);
        lcd.rect(x, y, 24, 15);
        if (!on) lcd.rect(x + 1, y + 1, 22, 13, 0);
        lcd.text(String(i + 1), x + 3, y + 4, { on: on ? 0 : 1 });
        lcd.sprite(rows, x + 12, y + 4, on ? 0 : 1);
      });
    },
    timeUp: () => (right() ? 1 : 0),
    state: () => ({ bugs: [...bugs].map((i) => i + 1) }),
  };
};
