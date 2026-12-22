// Small pictures and helpers shared by the mini games. Each game is one file in this folder:
// VCP.minis.name = ({ lcd, finish, words, hit, miss }) => ({ seconds, draw, press, tick, timeUp, state }).
// The top two pixel rows show the time left. finish(score) ends the game; see js/game.js for rewards.
window.VCP = window.VCP || {};
VCP.minis = {};

VCP.miniArt = {
  BUG: ['#.....#', '.#.#.#.', '..###..', '#.###.#', '.#####.', '#.###.#', '..###..'],
  BOT: ['...#...', '.#####.', '##.#.##', '#######', '.#...#.', '.#####.', '.......'],
  HEART: ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...', '.......'],
  MUG: ['.......', '#####..', '#######', '#####.#', '#######', '.###...', '.......'],
  FLAG: ['##.....', '#####..', '#######', '#####..', '##.....', '#......', '#......'],
  KEY: ['.##....', '#..#...', '#..####', '#..#.##', '.##....', '.......', '.......'],
  TOKEN: ['.###.', '#.#.#', '##.##', '#.#.#', '.###.'],
  // The same picture at double size
  double: (rows) => rows.flatMap((row) => { const wide = [...row].map((c) => c + c).join(''); return [wide, wide]; }),
  pick: (list) => list[Math.floor(Math.random() * list.length)],
};
