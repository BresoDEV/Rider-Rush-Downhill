// Small synthesizer. All music and effects run locally after the first input.
const audio = (() => {
  let ctx,
    master,
    engine,
    song,
    wind,
    grit,
    buffer,
    stepNum = 0,
    next = 0;
  function loopNoise(f, q) {
    let n = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain();
    n.buffer = buffer;
    n.loop = true;
    filter.type = 'bandpass';
    filter.frequency.value = f;
    filter.Q.value = q;
    gain.gain.value = 0;
    n.connect(filter).connect(gain).connect(engine);
    n.start();
    return { gain: gain.gain, frequency: filter.frequency };
  }
  function on() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return;
    }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      engine = ctx.createGain();
      song = ctx.createGain();
      engine.connect(master);
      master.connect(ctx.destination);
      song.connect(ctx.destination);
      buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      let data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      wind = loopNoise(480, 0.66);
      grit = loopNoise(132, 0.86);
      sync();
    } catch (e) {
      ctx = null;
    }
  }
  function sync() {
    if (!ctx) return;
    master.gain.value = prefs.sound ? 0.53 : 0;
    song.gain.value = prefs.music ? 0.29 : 0;
  }
  function tone(f, f2, len, v, type = 'sine', delay = 0, out = master) {
    if (!ctx) return;
    let o = ctx.createOscillator(),
      g = ctx.createGain(),
      t = ctx.currentTime + delay;
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f2, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + len + 0.018);
  }
  function hit(f, v, len, delay = 0, out = master) {
    if (!ctx) return;
    let src = ctx.createBufferSource(),
      g = ctx.createGain(),
      filter = ctx.createBiquadFilter(),
      t = ctx.currentTime + delay;
    src.buffer = buffer;
    filter.type = 'bandpass';
    filter.frequency.value = f;
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(filter).connect(g).connect(out);
    src.start(t);
    src.stop(t + len + 0.02);
  }
  function sound(k, n) {
    if (!ctx || !prefs.sound) return;
    if (k === 'count') tone(n ? 517 : 1034, n ? 510 : 1350, n ? 0.26 : 0.7, 0.32, 'triangle');
    if (k === 'click') tone(550, 919, 0.132, 0.17, 'square');
    if (k === 'crash' || k === 'hit' || k === 'shove') {
      hit(330, 0.94, 0.381);
      tone(154, 37, 0.27, 0.36, 'triangle');
    }
    if (k === 'jump' || k === 'whoosh') hit(1222, 0.43, 0.31);
    if (k === 'boost' || k === 'bonus' || k === 'link') {
      tone(655, 766, 0.19, 0.19);
      tone(880, 1320, 0.31, 0.18, 'sine', 0.064);
    }
    if (k === 'land' || k === 'thump' || k === 'miss') {
      tone(115, 28, 0.29, 0.34);
      hit(433, 0.42, 0.27);
      if (k === 'land') tone(442, 880, 0.34, 0.21, 'triangle', 0.09);
    }
    if (k === 'finish' || k === 'split')
      [330, 494, 660, 880].forEach((note, j) => tone(note, note, 0.5, 0.27, 'triangle', j * 0.092));
  }
  function update() {
    if (!ctx) return;
    const a = screen === 'race' && race?.count === 0 ? race.p : null;
    const u = a ? clamp(a.speed / 32) : 0,
      t = ctx.currentTime;
    wind.gain.setTargetAtTime(u * u * 0.196, t, 0.094);
    wind.frequency.setTargetAtTime(419 + u * 450 + (a?.boosting ? 580 : 0), t, 0.11);
    grit.gain.setTargetAtTime(a?.ground && a.loop < 0 ? u * (a.offroad ? 0.39 : 0.21) : 0, t, 0.04);
    if (!prefs.music || screen === 'pause' || document.hidden) {
      song.gain.value = 0;
      return;
    }
    song.gain.value = 0.29;
    if (next < t - 0.25) next = t + 0.06;
    while (next < t + 0.127) {
      let j = stepNum % 16,
        b = [55, 55, 65.407, 49, 55, 55, 73.416, 49][floor(stepNum / 16) % 8],
        offset = max(0, next - t);
      if ([0, 6, 10].includes(j)) tone(160, 35, 0.248, 0.5, 'sine', offset, song);
      if (j === 4 || j === 12) {
        hit(2750, 0.54, 0.187, offset, song);
        tone(263, 130, 0.136, 0.28, 'triangle', offset, song);
      }
      if (j % 2 === 0 || j === 11 || j === 15) hit(7420, j % 4 === 2 ? 0.24 : 0.13, 0.078, offset, song);
      if ([0, 2, 3, 6, 8, 9, 11, 14].includes(j))
        tone(b * (j === 11 ? 2 : 1), b, 0.189, 0.29, 'sawtooth', offset, song);
      if ([0, 3, 7, 10, 14].includes(j)) {
        let f = b * [4, 6, 8, 6, 4][[0, 3, 7, 10, 14].indexOf(j)];
        tone(f, f * 1.009, 0.33, 0.26, 'triangle', offset, song);
      }
      next += 60 / 157 / 4;
      stepNum++;
    }
  }
  return { on, sync, sound, update };
})();
