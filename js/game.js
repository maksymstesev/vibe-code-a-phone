// The rules of a round. No text, no drawing: numbers in, numbers out.
var VCP = globalThis.VCP = globalThis.VCP || {};

VCP.rules = {
  start: { progress: 0, bugs: 0, limit: 100 },
  shipAt: 100,     // progress needed to ship
  shipBugs: 3,     // most bugs allowed when shipping
  maxBugs: 10,     // this many bugs breaks the app
  // [lowest, highest] change for each request; cost comes off the usage limit
  actions: {
    1: { progress: [3, 6], bugs: [0, 2], cost: 2 },
    2: { progress: [2, 4], bugs: [0, 1], cost: 2 },
    3: { progress: [5, 8], bugs: [1, 2], cost: 3 },
    4: { progress: [-4, -2], bugs: [-2, -1], cost: 1 },
    5: { progress: [0, 0], bugs: [-4, -1], cost: 3 },
    6: { cost: 2 },
    7: { progress: [0, 0], bugs: [0, 0], cost: 1 },
    8: { progress: [10, 16], bugs: [3, 5], cost: 7 },
    9: { cost: 5 },
  },
  fixBackfires: 0.15, // chance that "Fix it" adds a bug
  insight: 1,         // extra bugs fixed right after "Explain yourself"
  callsAfter: [[6, 9], [16, 20]], // a call comes in after this many requests
  calls: {
    scope: { progress: -5, limit: 8 },
    budget: { bugs: 1, limit: 8 },
    demo: { progress: 5, bugs: 2 },
  },
  rejectedCall: { bugs: 1 },
  // A rare extra call: copying code from a forum. Rejecting it costs nothing.
  forum: { chance: 0.3, after: [10, 14], minBugs: 3, good: { bugs: -3 }, bad: { bugs: 2 }, luck: 0.5 },
  // Mini games. At most two per round, each kind once, with a few requests in between.
  // The launch game (deploy) comes on top of those two.
  minis: {
    perRound: 2,
    gap: 3,
    // how likely each trigger starts its game; low for triggers that last many requests
    chance: { squash: 0.22, rain: 0.6, zerg: 0.8, revert: 0.7, human: 0.025 },
    squashAt: 7,   // bugs
    rainBelow: 25, // usage limit
    // score is 0 to 1, or the pick for merge
    rewards: {
      squash: (score) => ({ bugs: -Math.floor(score * 3 + 0.001) }),
      standup: (score) => ({ limit: score ? 5 : 0 }),
      deploy: (score) => ({ bugs: score ? 0 : 2 }),
      merge: (pick) => ({ good: { progress: 5 }, bad: { bugs: 1 }, both: { progress: 3, bugs: 1 } })[pick],
      human: (score) => ({ free: score ? 1 : 0 }),
      rain: (score) => ({ limit: Math.round(score * 10) }),
      rush: (score) => ({ bugs: -Math.round(score * 3) }),
    },
  },
  keyboard: { progress: 8 }, // the old keyboard's single perfect request
  // Boosts that last. Each works once per round, and only one can run at a time.
  boosts: {
    coffee: { requests: 3, cost: 0, progress: 1 }, // free requests; then the mug is empty
    model: { requests: 3, cost: 2, progress: 2 },  // twice the progress for twice the cost
  },
  // Building requests in a row without a new bug that refill the battery, once it is this low.
  streak: { builds: 3, below: 50 },
};

VCP.createGame = (random = Math.random) => {
  const R = VCP.rules;
  const int = ([a, b]) => a + Math.floor(random() * (b - a + 1));
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  const g = { ...R.start, requests: 0, over: null, free: 0, boost: null, streak: 0, used: {} };
  let undo = null;      // progress and bugs before the last change
  let insight = false;  // the last request was "Explain yourself"
  const callAt = R.callsAfter.map(int);
  const kinds = Object.keys(R.calls);
  let minisLeft = R.minis.perRound;
  let miniFrom = 3; // no mini game before this request
  const played = {};
  let forumAt = random() < R.forum.chance ? int(R.forum.after) : Infinity;
  let nextKind = Math.floor(random() * kinds.length);

  // Applies a change and returns what really changed after clamping.
  const change = ({ progress = 0, bugs = 0, limit = 0 }, bugCap = R.maxBugs) => {
    const before = { progress: g.progress, bugs: g.bugs, limit: g.limit };
    g.progress = clamp(g.progress + progress, 0, 100);
    g.bugs = clamp(g.bugs + bugs, 0, Math.max(bugCap, g.bugs));
    g.limit = clamp(g.limit + limit, 0, 100);
    return { progress: g.progress - before.progress, bugs: g.bugs - before.bugs, limit: g.limit - before.limit };
  };

  g.canShip = () => g.progress >= R.shipAt && g.bugs <= R.shipBugs;

  // Starts a boost. Returns false if it is used up, or another one is still running.
  g.useBoost = (kind) => {
    if (g.over || g.used[kind]) return false;
    if (kind === 'keyboard') { // works at once, so it may join a running boost
      g.used.keyboard = true;
      const { progress } = change(R.keyboard);
      if (undo) undo.progress = Math.min(100, undo.progress + progress); // Revert does not take it away
      return true;
    }
    if (g.boost) return false;
    g.used[kind] = true;
    g.boost = { kind, left: R.boosts[kind].requests };
    return true;
  };

  // Sends request 1 to 9. The outcome name picks the group of jokes.
  g.request = (key) => {
    const rule = R.actions[key];
    let outcome = 'ok';
    const boost = g.boost ? R.boosts[g.boost.kind] : { cost: 1, progress: 1 };
    let delta = { limit: g.free ? 0 : -rule.cost * boost.cost || 0 };
    g.free = 0;
    g.requests++;
    if (g.boost && --g.boost.left === 0) g.boost = null;

    if (key === '9') {
      if (g.canShip()) {
        g.over = 'win';
        return { outcome: 'win', delta: { progress: 0, bugs: 0, limit: 0 } };
      }
      outcome = g.progress < R.shipAt ? 'early' : 'buggy';
    } else if (key === '6') {
      if (undo) {
        delta.progress = undo.progress - g.progress;
        delta.bugs = undo.bugs - g.bugs;
        undo = null;
      } else outcome = 'nothing';
    } else if (key === '5') {
      if (g.bugs === 0) outcome = 'nothing';
      else if (!insight && random() < R.fixBackfires) {
        outcome = 'worse';
        delta.bugs = 1;
      } else delta.bugs = int(rule.bugs) - (insight ? R.insight : 0);
    } else {
      delta.progress = int(rule.progress);
      if (delta.progress > 0) delta.progress *= boost.progress;
      delta.bugs = int(rule.bugs);
    }

    if (key !== '6' && (delta.progress || delta.bugs)) undo = { progress: g.progress, bugs: g.bugs };
    insight = key === '7';
    delta = change(delta);
    const builds = '1238'.includes(key);
    if (delta.bugs > 0 && key !== '6') g.streak = 0;
    else if (builds) g.streak++;
    const charged = builds && !g.used.charge && g.streak >= R.streak.builds && g.limit <= R.streak.below;
    if (charged) {
      g.used.charge = true;
      g.streak = 0;
      g.limit = 100;
    }
    if (g.bugs >= R.maxBugs) g.over = 'bugs';
    else if (g.limit <= 0) g.over = 'limit';
    return { outcome, delta, charged };
  };

  // Which mini game follows this request, or null. available: the kinds that are installed.
  g.takeMini = (key, outcome, available) => {
    if (g.over || !minisLeft || g.requests < miniFrom) return null;
    const can = (kind) => available.includes(kind) && !played[kind];
    const { chance, squashAt, rainBelow } = R.minis;
    let kind = null;
    if (g.limit < rainBelow && can('rain') && random() < chance.rain) kind = 'rain';
    else if (g.bugs >= squashAt && can('squash') && random() < chance.squash) kind = 'squash';
    else if (key === '8' && random() < chance.zerg) kind = ['standup', 'rush'].sort(() => random() - 0.5).find(can) || null;
    else if (key === '6' && outcome === 'ok' && can('merge') && random() < chance.revert) kind = 'merge';
    else if (can('human') && random() < chance.human) kind = 'human';
    if (kind) {
      played[kind] = true;
      minisLeft--;
      miniFrom = g.requests + R.minis.gap;
    }
    return kind;
  };
  // The launch game comes before the first launch that could succeed.
  g.needsDeploy = (available) => g.canShip() && available.includes('deploy') && !played.deploy;
  // Applies the result. Like a call, a mini game never ends the round by itself.
  g.endMini = (kind, score) => {
    played[kind] = true;
    const reward = R.minis.rewards[kind](score);
    const delta = change(reward, R.maxBugs - 1);
    if (reward.free) g.free = reward.free;
    if (delta.bugs || delta.progress) undo = null;
    if (delta.bugs > 0) g.streak = 0;
    return { ...delta, free: reward.free || 0 };
  };

  // Which call is waiting, or null. Each one is offered once.
  g.takeCall = () => {
    if (g.over) return null;
    if (g.requests >= forumAt && g.bugs >= R.forum.minBugs) {
      forumAt = Infinity;
      return 'forum';
    }
    if (!callAt.length || g.requests < callAt[0]) return null;
    callAt.shift();
    return kinds[nextKind++ % kinds.length];
  };
  // A call can hurt, but it never ends the round by itself.
  g.endCall = (kind, answered) => {
    undo = null;
    if (kind === 'forum') {
      const good = random() < R.forum.luck;
      const delta = answered ? change(good ? R.forum.good : R.forum.bad, R.maxBugs - 1) : change({});
      if (delta.bugs > 0) g.streak = 0;
      return { ...delta, failed: answered && !good };
    }
    const delta = change(answered ? R.calls[kind] : R.rejectedCall, R.maxBugs - 1);
    if (delta.bugs > 0) g.streak = 0;
    return delta;
  };

  return g;
};
