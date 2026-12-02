// (E2) Notes played by hand, by note blocks and by music boxes: one note at a time on one of the instruments
// in writing.js, made up with Web Audio as it plays (no sound files), quieter the further away it is.
import { NOTE_LOW } from './writing.js';

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

export class Tunes {
  constructor(sound) {
    this.sound = sound;
    this.bus = null;
    this.played = null; // (main.js: called with each note heard, for sound captions)
  }

  setup() {
    const c = this.sound.ctx;
    this.bus = c.createGain();
    this.bus.gain.value = 0.9;
    this.bus.connect(this.sound.master);
    // a little room, so the notes ring on
    const verb = c.createConvolver(), n = Math.floor(c.sampleRate * 1.4), b = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 4; }
    verb.buffer = b;
    const wet = c.createGain(); wet.gain.value = 0.18;
    this.bus.connect(verb).connect(wet).connect(this.sound.master);
  }

  get ready() { return this.sound.ready; }

  // Play note `n` (0.. above NOTE_LOW) on `inst`. gain: 0..1 (distance); pan: -1 (left) .. 1 (right); when:
  // seconds from now.
  play(inst, n, gain = 1, pan = 0, when = 0) {
    if (!this.ready || gain <= 0.01) return;
    if (!this.bus) this.setup();
    const c = this.sound.ctx, t = c.currentTime + Math.max(0, when), f = hz(NOTE_LOW + n);
    const out = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
    if (out.pan) out.pan.value = Math.max(-1, Math.min(1, pan));
    out.connect(this.bus);
    const env = (attack, hold, release, peak) => {
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak * gain, t + attack);
      g.gain.setValueAtTime(peak * gain, t + attack + hold);
      g.gain.exponentialRampToValueAtTime(0.0001, t + attack + hold + release);
      g.connect(out);
      return { g, end: t + attack + hold + release + 0.05 };
    };
    const osc = (type, freq, to, end, detune = 0) => {
      const o = c.createOscillator();
      o.type = type; o.frequency.value = freq; o.detune.value = detune;
      o.connect(to); o.start(t); o.stop(end);
      return o;
    };
    const filt = (type, freq, to, q = 1) => { const b = c.createBiquadFilter(); b.type = type; b.frequency.value = freq; b.Q.value = q; b.connect(to); return b; };
    switch (inst) {
      case 'flute': {
        const e = env(0.06, 0.25, 0.35, 0.22);
        const o = osc('sine', f, e.g, e.end);
        const lfo = c.createOscillator(), depth = c.createGain();
        lfo.frequency.value = 5.2; depth.gain.value = f * 0.007;
        lfo.connect(depth).connect(o.frequency); lfo.start(t); lfo.stop(e.end);
        const breath = env(0.03, 0.05, 0.1, 0.03);
        if (this.sound.noise) { const s = c.createBufferSource(); s.buffer = this.sound.noise; s.connect(filt('bandpass', f * 2, breath.g, 2)); s.start(t, Math.random() * 0.5, 0.2); }
        break;
      }
      case 'drum': {
        // low notes thump, high notes snap
        const low = n < 18;
        const e = env(0.002, 0, low ? 0.35 : 0.14, low ? 0.6 : 0.3);
        const o = osc(low ? 'sine' : 'triangle', f * (low ? 0.5 : 1), e.g, e.end);
        o.frequency.exponentialRampToValueAtTime(Math.max(30, f * (low ? 0.25 : 0.6)), t + 0.15);
        if (this.sound.noise) {
          const s = c.createBufferSource(), ne = env(0.001, 0, low ? 0.08 : 0.12, low ? 0.15 : 0.35);
          s.buffer = this.sound.noise; s.connect(filt(low ? 'lowpass' : 'highpass', low ? 400 : 2500, ne.g)); s.start(t, Math.random() * 0.5, 0.2);
        }
        break;
      }
      case 'bells': case 'chime': {
        const ring = inst === 'bells' ? 1.8 : 1.1;
        const e = env(0.003, 0, ring, 0.3);
        osc('sine', f * (inst === 'chime' ? 2 : 1), e.g, e.end);
        const e2 = env(0.003, 0, ring * 0.4, 0.1);
        osc('sine', f * (inst === 'chime' ? 5.4 : 2.76), e2.g, e2.end);
        break;
      }
      case 'harp': {
        const e = env(0.004, 0, 1.2, 0.32);
        osc('sine', f, e.g, e.end);
        const e2 = env(0.004, 0, 0.5, 0.08);
        osc('triangle', f * 2, e2.g, e2.end);
        break;
      }
      case 'bass': {
        const e = env(0.01, 0.1, 0.5, 0.45);
        osc('triangle', f / 2, filt('lowpass', 500, e.g), e.end);
        osc('sine', f / 4, e.g, e.end);
        break;
      }
      case 'marimba': {
        const e = env(0.002, 0, 0.45, 0.4);
        osc('sine', f, e.g, e.end);
        const e2 = env(0.002, 0, 0.08, 0.15);
        osc('sine', f * 4, e2.g, e2.end);
        break;
      }
      case 'horn': {
        const e = env(0.05, 0.25, 0.3, 0.2);
        const lp = filt('lowpass', f * 3, e.g, 1.5);
        osc('sawtooth', f, lp, e.end, -4); osc('sawtooth', f, lp, e.end, 4);
        break;
      }
      default: { // the lute: a plucked string
        const e = env(0.004, 0, 0.9, 0.3);
        const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2;
        lp.frequency.setValueAtTime(f * 7, t); lp.frequency.exponentialRampToValueAtTime(f * 1.2, t + 0.7);
        lp.connect(e.g);
        osc('triangle', f, lp, e.end); osc('sawtooth', f, lp, e.end, 5);
      }
    }
    this.played?.(inst, n, gain);
  }
}

// Playing a roll: call step(now) often; it plays the notes due since the last call. Loops when `loop`.
export class RollPlayer {
  constructor(doc, loop = true) {
    this.doc = doc; this.loop = loop; this.i = 0; this.start = null; this.done = false;
    this.length = doc.n.length ? doc.n[doc.n.length - 1][0] / 100 + 1 : 1;
  }
  // notes due between the last call and `now` (seconds): calls play(inst, note) for each
  step(now, play) {
    if (this.done) return;
    if (this.start === null) this.start = now;
    const n = this.doc.n;
    for (let guard = 0; guard < 64; guard++) {
      if (this.i >= n.length) {
        if (!this.loop) { this.done = true; return; }
        if (now - this.start < this.length) return;
        this.start += this.length; this.i = 0;
      }
      const at = this.start + n[this.i][0] / 100;
      if (at > now) return;
      if (now - at < 0.5) play(this.doc.i, n[this.i][1]); // (long behind, as after a pause: skip it)
      this.i++;
    }
  }
}
