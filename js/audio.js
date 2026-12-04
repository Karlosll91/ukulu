// Motor de sonido: síntesis de cuerda pulsada (Karplus-Strong), clics de metrónomo y secuenciador.
import { CHORD_BY_ID, chordMidis } from './data/chords.js';

let ctx = null;
let master = null;
const cache = new Map();
let muted = false;

export function setMuted(v) { muted = v; }

export function getCtx() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(comp);
    comp.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export const midiToFreq = m => 440 * Math.pow(2, (m - 69) / 12);

export function pluckBuffer(freq) {
  const key = Math.round(freq * 10);
  if (cache.has(key)) return cache.get(key);
  const c = getCtx();
  const sr = c.sampleRate;
  const dur = 2.6;
  const len = Math.floor(sr * dur);
  const buf = c.createBuffer(1, len, sr);
  const out = buf.getChannelData(0);
  // Karplus-Strong afinado: línea de retardo N + filtro promedio (0.5) + all-pass fraccional
  const D = sr / freq - 0.5;
  let N = Math.floor(D);
  let frac = D - N;
  if (frac < 0.1) { N -= 1; frac += 1; }
  const C = (1 - frac) / (1 + frac);
  const ring = new Float32Array(N);
  let prev = 0;
  for (let i = 0; i < N; i++) {
    const r = Math.random() * 2 - 1;
    prev = prev * 0.5 + r * 0.5; // ruido suavizado: ataque cálido de nailon
    ring[i] = prev;
  }
  const decay = Math.pow(0.001, 1 / (freq * 2.0)); // ~2 s para -60 dB
  let idx = 0, lastX = 0, apIn = 0, apOut = 0;
  for (let i = 0; i < len; i++) {
    const x = ring[idx];
    out[i] = x;
    const avg = 0.5 * (x + lastX);
    lastX = x;
    const y = C * avg + apIn - C * apOut;
    apIn = avg; apOut = y;
    ring[idx] = decay * y;
    idx = idx + 1 === N ? 0 : idx + 1;
  }
  // fundido de entrada mínimo para evitar clics
  for (let i = 0; i < 64; i++) out[i] *= i / 64;
  cache.set(key, buf);
  return buf;
}

export function playFreq(freq, when = 0, gain = 0.5, dur = null) {
  if (muted) return;
  const c = getCtx();
  const t = when || c.currentTime;
  const src = c.createBufferSource();
  src.buffer = pluckBuffer(freq);
  const g = c.createGain();
  g.gain.value = gain;
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 4200;
  src.connect(lp).connect(g).connect(master);
  src.start(t);
  if (dur) {
    g.gain.setValueAtTime(gain, t + dur);
    g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.08);
    src.stop(t + dur + 0.1);
  }
  return src;
}

export function playMidi(m, when = 0, gain = 0.5, dur = null) {
  return playFreq(midiToFreq(m), when, gain, dur);
}

// Rasguea un acorde. dir: 'D' (Sol→La) o 'U' (La→Sol)
export function strum(chordOrId, dir = 'D', when = 0, gain = 0.32, dur = null) {
  const chord = typeof chordOrId === 'string' ? CHORD_BY_ID[chordOrId] : chordOrId;
  if (!chord) return;
  const c = getCtx();
  const t = when || c.currentTime;
  const midis = chordMidis(chord);
  const order = dir === 'U' ? [3, 2, 1, 0] : [0, 1, 2, 3];
  const spread = dir === 'U' ? 0.014 : 0.018;
  order.forEach((s, k) => playMidi(midis[s], t + k * spread, gain * (dir === 'U' ? 0.8 : 1), dur));
}

export function chuck(when = 0) {
  if (muted) return;
  const c = getCtx();
  const t = when || c.currentTime;
  const len = Math.floor(c.sampleRate * 0.07);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  const src = c.createBufferSource();
  src.buffer = buf;
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 900;
  bp.Q.value = 0.8;
  const g = c.createGain();
  g.gain.value = 0.9;
  src.connect(bp).connect(g).connect(master);
  src.start(t);
}

export function click(when = 0, accent = false, vol = 0.5) {
  if (muted) return;
  const c = getCtx();
  const t = when || c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'triangle';
  o.frequency.value = accent ? 1760 : 1180;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol * (accent ? 1 : 0.6), t + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + 0.06);
}

// Sonidos de recompensa
export function chime(good = true) {
  if (muted) return;
  const c = getCtx();
  const t = c.currentTime;
  const notes = good ? [72, 76, 79, 84] : [64, 60];
  notes.forEach((m, i) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = good ? 'sine' : 'triangle';
    o.frequency.value = midiToFreq(m);
    const st = t + i * (good ? 0.07 : 0.12);
    g.gain.setValueAtTime(0.0001, st);
    g.gain.exponentialRampToValueAtTime(0.22, st + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, st + 0.35);
    o.connect(g).connect(master);
    o.start(st);
    o.stop(st + 0.4);
  });
}

// Secuenciador preciso con "lookahead": programa eventos en el reloj de audio
// y avisa a la interfaz cuando cada paso suena de verdad.
export class Sequencer {
  constructor({ bpm = 80, stepsPerBeat = 2, onStep, onVisual }) {
    this.bpm = bpm;
    this.stepsPerBeat = stepsPerBeat;
    this.onStep = onStep; // (stepIndex, time) — programar sonidos
    this.onVisual = onVisual; // (stepIndex) — actualizar UI
    this.running = false;
    this.queue = [];
  }
  get stepDur() { return 60 / this.bpm / this.stepsPerBeat; }
  start() {
    if (this.running) return;
    const c = getCtx();
    this.running = true;
    this.step = 0;
    this.nextTime = c.currentTime + 0.12;
    this.timer = setInterval(() => this.tick(), 25);
    const draw = () => {
      if (!this.running) return;
      const now = getCtx().currentTime;
      while (this.queue.length && this.queue[0].t <= now) {
        const ev = this.queue.shift();
        this.onVisual && this.onVisual(ev.step);
      }
      this.raf = requestAnimationFrame(draw);
    };
    this.raf = requestAnimationFrame(draw);
  }
  tick() {
    const c = getCtx();
    while (this.nextTime < c.currentTime + 0.12) {
      this.onStep && this.onStep(this.step, this.nextTime);
      this.queue.push({ step: this.step, t: this.nextTime });
      this.nextTime += this.stepDur;
      this.step++;
    }
  }
  stop() {
    this.running = false;
    clearInterval(this.timer);
    cancelAnimationFrame(this.raf);
    this.queue = [];
  }
}

// Mantener la pantalla encendida mientras se practica
let wakeLock = null;
export async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator && !wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    } else if (!on && wakeLock) {
      await wakeLock.release();
      wakeLock = null;
    }
  } catch (e) { /* no disponible */ }
}
