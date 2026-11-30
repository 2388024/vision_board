/**
 * Tiny generative ambient engine built on the Web Audio API.
 * No network, no licensing concerns — every track is synthesized live.
 */

type StopFn = () => void;
type TrackFactory = (ctx: AudioContext, out: AudioNode) => StopFn;

export interface SynthTrack {
  id: string;
  title: string;
  mood: string;
  start: TrackFactory;
}

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12);

function noiseBuffer(ctx: AudioContext, kind: 'white' | 'pink' | 'brown', seconds = 4) {
  const len = ctx.sampleRate * seconds;
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let b0 = 0, b1 = 0, b2 = 0, last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'white') d[i] = w;
      else if (kind === 'pink') {
        b0 = 0.997 * b0 + w * 0.029591;
        b1 = 0.985 * b1 + w * 0.032534;
        b2 = 0.95 * b2 + w * 0.048056;
        d[i] = (b0 + b1 + b2 + w * 0.05) * 1.6;
      } else {
        last = (last + 0.02 * w) / 1.02;
        d[i] = last * 3.5;
      }
    }
  }
  return buf;
}

function loopNoise(ctx: AudioContext, kind: 'white' | 'pink' | 'brown') {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx, kind);
  src.loop = true;
  return src;
}

/** Lookahead scheduler: calls `tick(time)` for each step of `stepDur` seconds. */
function scheduler(ctx: AudioContext, stepDur: number, tick: (t: number, step: number) => void): StopFn {
  let next = ctx.currentTime + 0.1;
  let step = 0;
  const id = window.setInterval(() => {
    while (next < ctx.currentTime + 0.35) {
      tick(next, step++);
      next += stepDur;
    }
  }, 60);
  return () => window.clearInterval(id);
}

/** Soft pad voice with slow attack/release. */
function pad(ctx: AudioContext, out: AudioNode, freq: number, t: number, dur: number, level = 0.05) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(level, t + dur * 0.4);
  g.gain.linearRampToValueAtTime(0, t + dur * 1.05);
  g.connect(out);
  [-6, 6].forEach((det, i) => {
    const o = ctx.createOscillator();
    o.type = i ? 'triangle' : 'sine';
    o.frequency.value = freq;
    o.detune.value = det;
    o.connect(g);
    o.start(t);
    o.stop(t + dur * 1.1);
  });
}

/** Mellow electric-piano-ish note. */
function keys(ctx: AudioContext, out: AudioNode, freq: number, t: number, level = 0.08, decay = 1.6) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(level, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  g.connect(out);
  const o1 = ctx.createOscillator();
  o1.type = 'sine';
  o1.frequency.value = freq;
  const o2 = ctx.createOscillator();
  o2.type = 'sine';
  o2.frequency.value = freq * 2;
  const g2 = ctx.createGain();
  g2.gain.value = 0.18;
  o1.connect(g);
  o2.connect(g2).connect(g);
  [o1, o2].forEach((o) => {
    o.start(t);
    o.stop(t + decay + 0.05);
  });
}

// ---------------------------------------------------------------- tracks

const softRain: TrackFactory = (ctx, out) => {
  const rain = loopNoise(ctx, 'pink');
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 400;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 5000;
  const rg = ctx.createGain();
  rg.gain.value = 0.22;
  rain.connect(hp).connect(lp).connect(rg).connect(out);
  rain.start();

  const padBus = ctx.createBiquadFilter();
  padBus.type = 'lowpass';
  padBus.frequency.value = 1400;
  padBus.connect(out);

  const chords = [
    [48, 55, 64, 71], // Cmaj7
    [45, 52, 60, 67], // Am7
    [41, 48, 57, 64], // Fmaj7
    [43, 50, 59, 64], // G6sus
  ];
  const stop = scheduler(ctx, 8, (t, step) => {
    chords[step % chords.length].forEach((n) => pad(ctx, padBus, midi(n), t, 8, 0.035));
  });
  // occasional droplets
  const drops = scheduler(ctx, 0.25, (t) => {
    if (Math.random() > 0.18) return;
    keys(ctx, padBus, midi(72 + [0, 4, 7, 11, 14][Math.floor(Math.random() * 5)]), t, 0.025, 1.2);
  });

  return () => {
    stop();
    drops();
    rain.stop();
  };
};

const lofiDreams: TrackFactory = (ctx, out) => {
  const bpm = 74;
  const eighth = 60 / bpm / 2;
  const warm = ctx.createBiquadFilter();
  warm.type = 'lowpass';
  warm.frequency.value = 2200;
  warm.connect(out);

  // vinyl crackle
  const crackle = loopNoise(ctx, 'white');
  const cbp = ctx.createBiquadFilter();
  cbp.type = 'bandpass';
  cbp.frequency.value = 3000;
  cbp.Q.value = 0.6;
  const cg = ctx.createGain();
  cg.gain.value = 0.012;
  crackle.connect(cbp).connect(cg).connect(out);
  crackle.start();
  const hissBuf = noiseBuffer(ctx, 'white', 1);

  const prog = [
    [50, 57, 60, 65], // Dm9-ish
    [43, 53, 59, 62], // G7
    [48, 55, 59, 64], // Cmaj7
    [45, 52, 55, 60], // Am7
  ];
  const melody = [74, 0, 72, 0, 69, 0, 0, 67, 72, 0, 0, 69, 67, 0, 64, 0];

  const kick = (t: number) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.15);
    g.gain.setValueAtTime(0.35, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 0.32);
  };
  const hat = (t: number, lvl: number) => {
    const s = ctx.createBufferSource();
    s.buffer = hissBuf;
    const f = ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 7000;
    const g = ctx.createGain();
    g.gain.setValueAtTime(lvl, t);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 0.05);
    s.connect(f).connect(g).connect(out);
    s.start(t, Math.random() * 0.5);
    s.stop(t + 0.06);
  };
  const snare = (t: number) => {
    const s = ctx.createBufferSource();
    s.buffer = hissBuf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1800;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.09, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    s.connect(f).connect(g).connect(out);
    s.start(t, Math.random() * 0.5);
    s.stop(t + 0.2);
  };

  const stop = scheduler(ctx, eighth, (t, step) => {
    const swing = step % 2 === 1 ? eighth * 0.12 : 0;
    const tt = t + swing;
    const bar = Math.floor(step / 8) % prog.length;
    const pos = step % 8;
    if (pos === 0) prog[bar].forEach((n, i) => keys(ctx, warm, midi(n), tt + i * 0.015, 0.045, eighth * 8));
    if (pos === 0 || pos === 5) kick(tt);
    if (pos === 4) snare(tt);
    hat(tt, pos % 2 ? 0.012 : 0.02);
    const m = melody[step % melody.length];
    if (m && Math.floor(step / 16) % 2 === 1) keys(ctx, warm, midi(m), tt, 0.03, 0.9);
  });

  return () => {
    stop();
    crackle.stop();
  };
};

const oceanDrift: TrackFactory = (ctx, out) => {
  const sea = loopNoise(ctx, 'brown');
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 900;
  const sg = ctx.createGain();
  sg.gain.value = 0.25;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoAmt = ctx.createGain();
  lfoAmt.gain.value = 0.18;
  lfo.connect(lfoAmt).connect(sg.gain);
  const lfo2 = ctx.createOscillator();
  lfo2.frequency.value = 0.07;
  const lfo2Amt = ctx.createGain();
  lfo2Amt.gain.value = 500;
  lfo2.connect(lfo2Amt).connect(lp.frequency);
  sea.connect(lp).connect(sg).connect(out);
  sea.start();
  lfo.start();
  lfo2.start();

  const droneBus = ctx.createGain();
  droneBus.gain.value = 0.6;
  droneBus.connect(out);
  const notes = [38, 45, 50, 57, 62];
  const stop = scheduler(ctx, 12, (t, step) => {
    const root = step % 2 ? -2 : 0;
    notes.forEach((n, i) => pad(ctx, droneBus, midi(n + root), t + i * 0.4, 13, 0.025));
  });

  return () => {
    stop();
    [sea, lfo, lfo2].forEach((n) => n.stop());
  };
};

export const SYNTH_TRACKS: SynthTrack[] = [
  { id: 'lofi', title: 'Lo-fi Dreams', mood: 'warm keys · vinyl', start: lofiDreams },
  { id: 'rain', title: 'Soft Rain Pad', mood: 'rain · slow chords', start: softRain },
  { id: 'ocean', title: 'Ocean Drift', mood: 'waves · drone', start: oceanDrift },
];

// ---------------------------------------------------------------- engine

export class AmbientEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private trackBus: GainNode | null = null;
  private stopCurrent: StopFn | null = null;
  private mediaSources = new WeakMap<HTMLMediaElement, MediaElementAudioSourceNode>();
  private volume = 0.6;

  private ensure() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.volume;
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.ratio.value = 3;
      this.master.connect(comp).connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  setVolume(v: number) {
    this.volume = v;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
  }

  playSynth(track: SynthTrack) {
    const ctx = this.ensure();
    this.stop();
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0, ctx.currentTime);
    bus.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.5);
    bus.connect(this.master!);
    this.trackBus = bus;
    this.stopCurrent = track.start(ctx, bus);
  }

  /** Route an <audio> element through the master volume. */
  attachMedia(el: HTMLMediaElement) {
    const ctx = this.ensure();
    this.stop();
    if (!this.mediaSources.has(el)) {
      const src = ctx.createMediaElementSource(el);
      src.connect(this.master!);
      this.mediaSources.set(el, src);
    }
  }

  stop() {
    const ctx = this.ctx;
    const bus = this.trackBus;
    const stopFn = this.stopCurrent;
    this.stopCurrent = null;
    this.trackBus = null;
    if (!ctx || !bus) return;
    bus.gain.cancelScheduledValues(ctx.currentTime);
    bus.gain.setValueAtTime(bus.gain.value, ctx.currentTime);
    bus.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
    // stop sources after the fade so nothing clicks
    window.setTimeout(() => {
      stopFn?.();
      bus.disconnect();
    }, 1200);
  }
}
