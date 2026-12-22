// Beeps, an original ringtone and vibration. Everything is generated: no audio files.
window.VCP = window.VCP || {};

VCP.sound = (() => {
  let ctx = null;
  let master = null;
  let ring = null; // { gain, timer } while the phone rings
  let muted = false;

  // Browsers allow sound only after a click or tap, so this runs from the first press.
  const unlock = () => {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (!ctx) {
      ctx = new Audio();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 1;
      const soften = ctx.createBiquadFilter(); // takes the edge off the square wave
      soften.type = 'lowpass';
      soften.frequency.value = 5200;
      master.connect(soften).connect(ctx.destination);
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  };
  for (const type of ['pointerdown', 'pointerup', 'click']) document.addEventListener(type, unlock, true);

  const tone = (freq, at, length, volume = 0.09, out = master) => {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = freq;
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(volume, at + 0.004);
    env.gain.setValueAtTime(volume, at + length - 0.01);
    env.gain.linearRampToValueAtTime(0, at + length);
    osc.connect(env).connect(out);
    osc.start(at);
    osc.stop(at + length + 0.01);
  };

  const note = (semitones) => 440 * 2 ** (semitones / 12); // 0 is A4
  // Plays [semitones or null for a rest, length in beats] pairs; returns the total time.
  const play = (tune, beat, start = 0.02, out = master, volume) => {
    let at = ctx.currentTime + start;
    const begin = at;
    for (const [pitch, beats] of tune) {
      if (pitch !== null) tone(note(pitch), at, beats * beat * 0.86, volume, out);
      at += beats * beat;
    }
    return at - begin;
  };

  // Our own ringtone: a bouncy call-and-answer in C.
  const RINGTONE = [
    [15, 1], [22, 1], [19, 1], [22, 1], [24, 2], [null, 1], [22, 1],
    [15, 1], [22, 1], [19, 1], [22, 1], [17, 2], [null, 2],
    [14, 1], [20, 1], [17, 1], [20, 1], [22, 2], [null, 1], [20, 1],
    [19, 1], [17, 1], [14, 1], [10, 1], [15, 3], [null, 5],
  ];

  const TUNES = {
    reply: [[15, 1], [22, 1]],
    bad: [[10, 1], [4, 2]],
    win: [[10, 1], [14, 1], [17, 1], [22, 2], [17, 1], [22, 4]],
    lose: [[12, 2], [9, 2], [6, 2], [3, 5]],
    eat: [[22, 1], [27, 1]],
    clink: [[34, 0.6], [31, 0.6], [34, 0.6]],
    boost: [[10, 1], [15, 1], [19, 1], [22, 2]],
    charge: [[3, 1], [7, 1], [10, 1], [15, 1], [19, 1], [22, 3]],
    secret: [[15, 1], [17, 1], [19, 1], [22, 1], [27, 3]],
  };

  // Each row of keys beeps a little higher, like small tone steps on an old handset.
  const KEY_ROWS = ['c navi up down', '1 2 3', '4 5 6', '7 8 9', '* 0 #'].map((row) => row.split(' '));

  const vibrate = (pattern) => {
    try { navigator.vibrate?.(pattern); } catch { /* not allowed here */ }
  };

  return {
    get muted() { return muted; },
    get ringing() { return !!ring; },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.setValueAtTime(muted ? 0 : 1, ctx.currentTime);
      return muted;
    },
    key(id) {
      vibrate(12);
      if (!ctx) return;
      const row = KEY_ROWS.findIndex((keys) => keys.includes(id));
      tone(1050 + row * 45, ctx.currentTime, 0.075);
    },
    tune(name) {
      if (ctx) play(TUNES[name], 0.075, 0.05);
    },
    startRing() {
      this.stopRing();
      ring = { gain: null, timer: 0, buzz: 0 };
      const buzz = () => vibrate([420, 180, 420]);
      buzz();
      ring.buzz = setInterval(buzz, 1500);
      if (!ctx) return;
      ring.gain = ctx.createGain();
      ring.gain.connect(master);
      const loop = () => {
        const seconds = play(RINGTONE, 0.115, 0.05, ring.gain, 0.11);
        ring.timer = setTimeout(loop, seconds * 1000);
      };
      loop();
    },
    stopRing() {
      if (!ring) return;
      clearTimeout(ring.timer);
      clearInterval(ring.buzz);
      ring.gain?.disconnect(); // silences notes already scheduled
      ring = null;
      vibrate(0);
    },
    vibrate,
  };
})();
