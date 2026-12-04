// Micrófono: detección de tono (afinador) y de acordes (cromagrama).
import { getCtx } from './audio.js';
import { CHORDS, chordPitchClasses } from './data/chords.js';

let stream = null;
let source = null;
let analyser = null;
let users = 0;

export async function openMic() {
  const c = getCtx();
  if (!stream) {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    source = c.createMediaStreamSource(stream);
    analyser = c.createAnalyser();
    analyser.fftSize = 8192;
    analyser.smoothingTimeConstant = 0;
    source.connect(analyser);
  }
  users++;
  return analyser;
}

export function closeMic() {
  users = Math.max(0, users - 1);
  if (users === 0 && stream) {
    stream.getTracks().forEach(t => t.stop());
    try { source.disconnect(); } catch (e) {}
    stream = null; source = null; analyser = null;
  }
}

const timeBuf = new Float32Array(8192);

// Detección de frecuencia fundamental con YIN simplificado. Devuelve { freq, rms } o null.
export function detectPitch(an, minF = 70, maxF = 1100) {
  const sr = an.context.sampleRate;
  const size = 4096;
  const buf = timeBuf.subarray(0, an.fftSize);
  an.getFloatTimeDomainData(buf);
  const x = buf.subarray(buf.length - size);
  let rms = 0;
  for (let i = 0; i < size; i++) rms += x[i] * x[i];
  rms = Math.sqrt(rms / size);
  if (rms < 0.008) return { freq: null, rms };

  const minTau = Math.floor(sr / maxF);
  const maxTau = Math.min(Math.floor(sr / minF), size / 2);
  const W = size - maxTau;
  const d = new Float32Array(maxTau + 1);
  for (let tau = 1; tau <= maxTau; tau++) {
    let s = 0;
    for (let i = 0; i < W; i++) {
      const v = x[i] - x[i + tau];
      s += v * v;
    }
    d[tau] = s;
  }
  // función de diferencia normalizada acumulada
  const cmnd = new Float32Array(maxTau + 1);
  cmnd[0] = 1;
  let run = 0;
  for (let tau = 1; tau <= maxTau; tau++) {
    run += d[tau];
    cmnd[tau] = run ? d[tau] * tau / run : 1;
  }
  const threshold = 0.15;
  let tau = -1;
  for (let t = minTau; t <= maxTau; t++) {
    if (cmnd[t] < threshold) {
      while (t + 1 <= maxTau && cmnd[t + 1] < cmnd[t]) t++;
      tau = t;
      break;
    }
  }
  if (tau === -1) {
    // sin cruce claro: tomar el mínimo global si es razonable
    let best = 1, bt = -1;
    for (let t = minTau; t <= maxTau; t++) if (cmnd[t] < best) { best = cmnd[t]; bt = t; }
    if (best > 0.35) return { freq: null, rms };
    tau = bt;
  }
  // interpolación parabólica
  let better = tau;
  if (tau > 1 && tau < maxTau) {
    const s0 = cmnd[tau - 1], s1 = cmnd[tau], s2 = cmnd[tau + 1];
    const den = 2 * (2 * s1 - s2 - s0);
    if (den) better = tau + (s2 - s0) / den;
  }
  return { freq: sr / better, rms, clarity: 1 - cmnd[tau] };
}

export function freqToMidi(f) { return 69 + 12 * Math.log2(f / 440); }

// Cromagrama: energía por clase de altura (0 = Do) a partir del espectro
let freqBuf = null;
export function chroma(an) {
  if (!freqBuf || freqBuf.length !== an.frequencyBinCount) freqBuf = new Float32Array(an.frequencyBinCount);
  an.getFloatFrequencyData(freqBuf);
  const sr = an.context.sampleRate;
  const binHz = sr / an.fftSize;
  const ch = new Float32Array(12);
  let total = 0;
  const lo = Math.floor(240 / binHz), hi = Math.ceil(1400 / binHz);
  for (let b = lo; b <= hi; b++) {
    const db = freqBuf[b];
    if (db < -85) continue;
    // solo picos locales para reducir ruido
    if (!(freqBuf[b] >= freqBuf[b - 1] && freqBuf[b] >= freqBuf[b + 1])) continue;
    const mag = Math.pow(10, db / 20);
    const f = b * binHz;
    const m = 69 + 12 * Math.log2(f / 440);
    const pc = ((Math.round(m) % 12) + 12) % 12;
    const w = mag * (f < 700 ? 1 : 0.6); // los armónicos altos pesan menos
    ch[pc] += w;
    total += w;
  }
  if (total > 0) for (let i = 0; i < 12; i++) ch[i] /= total;
  return { ch, energy: total };
}

const TEMPLATES = CHORDS.map(c => {
  const t = new Float32Array(12);
  chordPitchClasses(c).forEach(pc => { t[pc] = 1; });
  return { id: c.id, t };
});

function cosine(a, b) {
  let ab = 0, aa = 0, bb = 0;
  for (let i = 0; i < 12; i++) { ab += a[i] * b[i]; aa += a[i] * a[i]; bb += b[i] * b[i]; }
  return aa && bb ? ab / Math.sqrt(aa * bb) : 0;
}

// Devuelve los acordes ordenados por parecido con lo que suena
export function matchChords(ch) {
  return TEMPLATES.map(({ id, t }) => ({ id, score: cosine(ch, t) })).sort((a, b) => b.score - a.score);
}

export function micSupported() {
  return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
}
