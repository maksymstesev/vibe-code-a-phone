// Merge conflict: keep line 1, line 2 or both. One of the two lines is always the sane one.
VCP.minis.merge = ({ lcd, finish, words }) => {
  // [sane, silly]. Code stays in English in every language.
  const CODE = [
    ['fixed = true', 'fixed = maybe'],
    ['wait(1 second)', 'wait(1 year)'],
    ['bugs = count()', 'bugs = 0 // lol'],
    ['greet(users)', 'delete(users)'],
    ['save(file)', 'save(nobody)'],
    ['price = 5', 'price = banana'],
    ['if (ok) ship()', 'if (friday) ship()'],
    ['test(app)', 'trust(app)'],
  ];
  const [sane, silly] = VCP.miniArt.pick(CODE);
  const saneFirst = Math.random() < 0.5;
  const lines = saneFirst ? [sane, silly] : [silly, sane];
  return {
    seconds: 15,
    press(key) {
      if (key === '1' || key === '2') finish((key === '1') === saneFirst ? 'good' : 'bad');
      if (key === '3') finish('both');
    },
    draw() {
      const { screen } = VCP.i18n.current;
      lines.forEach((code, i) => {
        const y = 5 + i * 20;
        lcd.rect(0, y, 9, 11);
        lcd.text(String(i + 1), 3, y + 2, { bold: true, on: 0 });
        lcd.text(code, 12, y + 2);
        for (let x = 0; x < 96; x += 3) lcd.set(x, y + 15);
      });
      lcd.rect(0, 46, 9, 11);
      lcd.text('3', 3, 48, { bold: true, on: 0 });
      lcd.text(words().both, 12, screen.line > 9 ? 47 : 48);
    },
    timeUp: () => 'both',
    state: () => ({ good: saneFirst ? '1' : '2' }),
  };
};
