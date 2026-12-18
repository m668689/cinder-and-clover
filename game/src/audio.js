// Procedural WebAudio sounds: card slides, ember chimes, clashes, a small
// win/loss figure. No audio files. Everything is created lazily on the
// first user gesture, and M mutes.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  }

  function tone(freq, dur, type = 'sine', gain = 0.12, delay = 0, slideTo = null) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, gain = 0.08, delay = 0, freq = 900) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const g = ac.createGain();
    g.gain.value = gain;
    src.connect(filter).connect(g).connect(ac.destination);
    src.start(t0);
  }

  return {
    unlock() { if (!muted) ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    select() { tone(660, 0.07, 'triangle', 0.05); },
    play() { noise(0.16, 0.07, 0, 1400); tone(392, 0.14, 'triangle', 0.07, 0.03); tone(587, 0.18, 'triangle', 0.06, 0.1); },
    spell() { tone(880, 0.3, 'sine', 0.09, 0, 1760); noise(0.25, 0.04, 0, 2600); },
    clash() { noise(0.14, 0.14, 0, 500); tone(140, 0.18, 'square', 0.05, 0, 90); },
    hurt() { tone(220, 0.22, 'sawtooth', 0.06, 0, 150); },
    heal() { tone(523, 0.2, 'sine', 0.07); tone(784, 0.28, 'sine', 0.07, 0.12); },
    draw() { noise(0.1, 0.05, 0, 2000); },
    turn() { tone(494, 0.12, 'triangle', 0.06); tone(659, 0.16, 'triangle', 0.06, 0.09); },
    invalid() { tone(180, 0.12, 'square', 0.04); },
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, 'triangle', 0.09, i * 0.14)); },
    loss() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.08, i * 0.17)); },
  };
}
