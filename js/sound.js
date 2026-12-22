// Beeps, an original ringtone and vibration. Everything is generated: no audio files.
window.VCP = window.VCP || {};

VCP.sound = (() => {
  let ctx = null;
  let master = null;
  let ring = null; // { gain, timer } while the phone rings
  let muted = false;
  const STORE = 'vibe-code-o-phone.volume';
  const NORMAL = 0.7; // slider position at which sounds play at their written loudness
  let volume = NORMAL;
  try {
    const saved = parseFloat(localStorage.getItem(STORE));
    if (saved >= 0 && saved <= 1) volume = saved;
  } catch { /* private mode */ }
  // Ears notice small changes at low volume more, hence the curve.
  const level = () => (muted ? 0 : (volume / NORMAL) ** 1.6);
  const apply = () => {
    if (master) master.gain.setValueAtTime(level(), ctx.currentTime);
    api.onChange?.();
  };

  // Browsers allow sound only after a click or tap, so this runs from the first press.
  const unlock = () => {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (!ctx) {
      ctx = new Audio();
      master = ctx.createGain();
      master.gain.value = level();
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
    mini: [[15, 1], [15, 1], [22, 2]],
    boost: [[10, 1], [15, 1], [19, 1], [22, 2]],
    charge: [[3, 1], [7, 1], [10, 1], [15, 1], [19, 1], [22, 3]],
    secret: [[15, 1], [17, 1], [19, 1], [22, 1], [27, 3]],
  };

  // Each row of keys beeps a little higher, like small tone steps on an old handset.
  const KEY_ROWS = ['c navi up down', '1 2 3', '4 5 6', '7 8 9', '* 0 #'].map((row) => row.split(' '));

  const vibrate = (pattern) => {
    try { navigator.vibrate?.(pattern); } catch { /* not allowed here */ }
  };

  const api = {
    onChange: null, // called when the volume or mute changes
    get volume() { return volume; },
    // Moving the slider also ends mute.
    setVolume(value) {
      volume = value;
      muted = false;
      try { localStorage.setItem(STORE, value.toFixed(2)); } catch { /* private mode */ }
      apply();
    },
    get muted() { return muted; },
    get ringing() { return !!ring; },
    toggleMute() {
      muted = !muted;
      apply();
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
    // An old mechanical keyboard: a sharp click and a low knock per key, in a human rhythm.
    typing() {
      if (!ctx) return;
      const noise = ctx.createBuffer(1, ctx.sampleRate * 0.03, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 6;
      const click = (at, pitch, volume) => {
        const source = ctx.createBufferSource();
        const band = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        source.buffer = noise;
        band.type = 'bandpass';
        band.frequency.value = pitch;
        band.Q.value = 1.4;
        gain.gain.value = volume;
        source.connect(band).connect(gain).connect(master);
        source.start(at);
      };
      const knock = (at, pitch) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(pitch, at);
        osc.frequency.exponentialRampToValueAtTime(pitch / 2, at + 0.03);
        gain.gain.setValueAtTime(0.14, at);
        gain.gain.exponentialRampToValueAtTime(0.001, at + 0.04);
        osc.connect(gain).connect(master);
        osc.start(at);
        osc.stop(at + 0.05);
      };
      let at = ctx.currentTime + 0.03;
      for (let i = 0; i < 13; i++) {
        const last = i === 12; // the final key is a firm Enter
        click(at, 2300 + Math.random() * 1500, last ? 1.3 : 0.8); // key down
        knock(at, last ? 130 : 190 + Math.random() * 50);
        click(at + 0.05, 3600 + Math.random() * 900, 0.35); // key up
        at += i === 11 ? 0.2 : 0.07 + Math.random() * 0.06;
      }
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
  return api;
})();
