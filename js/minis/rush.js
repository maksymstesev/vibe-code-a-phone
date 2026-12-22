// Zerg rush: agents run down three lanes. Stop the bugs with 1, 2 and 3; let the robots in.
VCP.minis.rush = ({ lcd, finish, hit, miss }) => {
  const { BUG, BOT, double } = VCP.miniArt;
  const big = { bug: double(BUG), bot: double(BOT) };
  const TOTAL = 12;
  // Seven bugs and five robots in random order
  const line = [...Array(TOTAL).keys()].map((i) => (i < 7 ? 'bug' : 'bot')).sort(() => Math.random() - 0.5);
  const BUGS = 7;
  let runners = []; // { lane, y, type }
  let sent = 0;
  let next = 200;
  let stopped = 0;
  let wrong = 0;
  let last = -1;
  const score = () => Math.max(0, Math.min(1, (stopped - wrong) / BUGS));
  return {
    seconds: 15,
    tick(ms) {
      next -= ms;
      if (next <= 0 && sent < TOTAL) {
        let lane = Math.floor(Math.random() * 3);
        if (lane === last) lane = (lane + 1) % 3;
        last = lane;
        runners.push({ lane, y: -10, type: line[sent++] });
        next = 950 - sent * 20;
      }
      for (const r of runners) r.y += ms * 0.024;
      runners = runners.filter((r) => r.y < 41);
      if (sent === TOTAL && !runners.length) finish(score());
    },
    press(key) {
      const lane = Number(key) - 1;
      if (!(lane >= 0 && lane < 3)) return;
      const front = runners.filter((r) => r.lane === lane && r.y > -8).sort((a, b) => b.y - a.y)[0];
      if (!front) return;
      runners.splice(runners.indexOf(front), 1);
      if (front.type === 'bug') {
        stopped++;
        hit();
      } else {
        wrong++;
        miss();
      }
    },
    draw() {
      for (const r of runners) lcd.sprite(big[r.type], r.lane * 32 + 9, Math.round(r.y) + 3);
      for (let lane = 0; lane < 3; lane++) {
        lcd.rect(lane * 32 + 1, 54, 30, 10);
        lcd.text(String(lane + 1), lane * 32 + 16, 56, { bold: true, align: 'center', on: 0 });
      }
    },
    timeUp: score,
    state: () => ({ runners: runners.map((r) => ({ ...r })), stopped, wrong }),
  };
};
