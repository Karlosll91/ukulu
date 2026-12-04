import { h, vibrate } from '../ui.js';
import { openMic, closeMic, detectPitch, freqToMidi, micSupported } from '../mic.js';
import { playMidi, chime, keepAwake } from '../audio.js';
import { getState, setSetting, noteTuned, addXP } from '../progress.js';
import { NOTE_NAMES, NOTE_SOLFEGE } from '../data/chords.js';

export const TUNINGS = {
  standard: { name: 'Estándar (G C E A)', midis: [67, 60, 64, 69] },
  lowg: { name: 'Sol grave (low G)', midis: [55, 60, 64, 69] },
  d: { name: 'En Re (A D F♯ B)', midis: [69, 62, 66, 71] },
  baritone: { name: 'Barítono (D G B E)', midis: [50, 55, 59, 64] },
};

const noteLabel = (m, sol) => {
  const pc = ((Math.round(m) % 12) + 12) % 12;
  const oct = Math.floor(Math.round(m) / 12) - 1;
  return { name: (sol ? NOTE_SOLFEGE : NOTE_NAMES)[pc], oct };
};

export default function tuner(root) {
  const st = getState().settings;
  let tuningKey = TUNINGS[st.tuning] ? st.tuning : 'standard';
  let target = -1; // -1 = automático
  const tunedNow = new Set();

  root.appendChild(h(`<div class="view-head"><h2>Afinador</h2><p>Toca una cuerda cerca del micrófono. Las clavijas se encienden en verde cuando la cuerda queda afinada.</p></div>`));

  const ticks = [];
  for (let c = -50; c <= 50; c += 5) {
    const a = (c / 50) * 60 * Math.PI / 180;
    const major = c % 25 === 0;
    const r1 = 140, r2 = major ? 120 : 128;
    ticks.push(`<line class="tick ${major ? 'major' : ''}" x1="${160 + r1 * Math.sin(a)}" y1="${170 - r1 * Math.cos(a)}" x2="${160 + r2 * Math.sin(a)}" y2="${170 - r2 * Math.cos(a)}"/>`);
  }
  const zoneA = (5 / 50) * 60 * Math.PI / 180;
  const zr = 133;
  const panel = h(`<div class="tuner">
    <svg class="gauge" viewBox="0 0 320 185" aria-hidden="true">
      <path class="zone" d="M${160 - zr * Math.sin(zoneA)} ${170 - zr * Math.cos(zoneA)} A${zr} ${zr} 0 0 1 ${160 + zr * Math.sin(zoneA)} ${170 - zr * Math.cos(zoneA)}"/>
      ${ticks.join('')}
      <text x="40" y="160" fill="rgba(255,255,255,.7)" font-size="13" font-family="Lexend">grave</text>
      <text x="280" y="160" fill="rgba(255,255,255,.7)" font-size="13" font-family="Lexend" text-anchor="end">aguda</text>
      <g class="needle" style="transform:rotate(0deg)"><line x1="160" y1="170" x2="160" y2="40" stroke="#FFC93C" stroke-width="5" stroke-linecap="round"/></g>
      <circle cx="160" cy="170" r="10" fill="#FFC93C"/>
    </svg>
    <div class="note" aria-live="polite">–</div>
    <div class="hz">Esperando sonido</div>
    <div class="msg"></div>
    <div class="headstock"></div>
    <div class="small" style="opacity:.8" id="modeTxt">Modo automático: detecta la cuerda sola. Toca una clavija para fijarla.</div>
  </div>`);
  root.appendChild(panel);

  const controls = h(`<div class="tuner-controls">
    <button class="btn big mic-btn">🎤 Activar micrófono</button>
    <div class="panel" style="margin:0">
      <div class="spread" style="margin-bottom:10px"><b>Tonos de referencia</b><span class="small muted">para afinar de oído</span></div>
      <div class="ref-row"></div>
      <label class="small muted" style="display:block;margin:14px 0 6px">Afinación</label>
      <select class="pick" aria-label="Afinación">${Object.entries(TUNINGS).map(([k, t]) => `<option value="${k}">${t.name}</option>`).join('')}</select>
    </div>
    <div class="tip">Afina siempre subiendo hacia la nota. Si te pasaste, baja un poco la cuerda y vuelve a subir despacio.</div>
  </div>`);
  root.appendChild(controls);

  const needle = panel.querySelector('.needle');
  const noteEl = panel.querySelector('.note');
  const hzEl = panel.querySelector('.hz');
  const msgEl = panel.querySelector('.msg');
  const head = panel.querySelector('.headstock');
  const refRow = controls.querySelector('.ref-row');
  const micBtn = controls.querySelector('.mic-btn');
  const sel = controls.querySelector('select');
  sel.value = tuningKey;

  function renderStrings() {
    const t = TUNINGS[tuningKey];
    const sol = getState().settings.solfege;
    const lab = i => noteLabel(t.midis[i], sol).name;
    // clavijero 2+2: G y C a la izquierda, E y A a la derecha
    const pegs = [
      { i: 0, x: 40, y: 60 }, { i: 1, x: 40, y: 130 }, { i: 3, x: 190, y: 60 }, { i: 2, x: 190, y: 130 },
    ];
    head.innerHTML = `<svg viewBox="0 0 230 200" aria-label="Clavijero: toca una clavija para elegir la cuerda">
      <path d="M78 10 h74 q14 0 14 14 l-8 170 h-86 l-8 -170 q0 -14 14 -14z" fill="#6E4428"/>
      ${[0, 1, 2, 3].map(k => `<line x1="${96 + k * 12.5}" y1="196" x2="${96 + k * 12.5}" y2="${[60, 130, 130, 60][k] + 0}" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/>`).join('')}
      ${pegs.map(p => `<g class="peg ${target === p.i ? 'active' : ''} ${tunedNow.has(p.i) ? 'ok' : ''}" data-i="${p.i}" role="button" aria-label="Cuerda ${lab(p.i)}">
        <line x1="${p.x < 100 ? p.x + 18 : p.x - 18}" y1="${p.y}" x2="${p.x < 100 ? 84 : 146}" y2="${p.y}" stroke="#D9D2C5" stroke-width="7" stroke-linecap="round"/>
        <circle class="knob" cx="${p.x}" cy="${p.y}" r="24"/><text x="${p.x}" y="${p.y + 6}">${lab(p.i)}</text></g>`).join('')}
    </svg>`;
    refRow.innerHTML = t.midis.map((m, i) => { const l = noteLabel(m, sol); return `<button data-i="${i}" class="${tunedNow.has(i) ? 'ok' : ''}">${l.name}<sub style="opacity:.6">${l.oct}</sub></button>`; }).join('');
  }
  renderStrings();

  head.addEventListener('click', e => {
    const g = e.target.closest('.peg');
    if (!g) return;
    const i = +g.dataset.i;
    target = target === i ? -1 : i;
    panel.querySelector('#modeTxt').textContent = target === -1
      ? 'Modo automático: detecta la cuerda sola. Toca una clavija para fijarla.'
      : `Fijado en la cuerda ${noteLabel(TUNINGS[tuningKey].midis[i], getState().settings.solfege).name}. Toca la clavija otra vez para volver a automático.`;
    if (!running) playMidi(TUNINGS[tuningKey].midis[i], 0, 0.55);
    renderStrings();
  });
  refRow.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) playMidi(TUNINGS[tuningKey].midis[+b.dataset.i], 0, 0.6);
  });
  sel.addEventListener('change', () => { tuningKey = sel.value; setSetting('tuning', tuningKey); tunedNow.clear(); target = -1; renderStrings(); });

  // ---------- micrófono ----------
  let running = false, an = null, timer = null;
  const hist = [];
  let holdSince = 0, holdString = -1;

  if (!micSupported()) {
    micBtn.disabled = true;
    controls.prepend(h('<div class="notice">Este navegador no permite usar el micrófono. Abre Ukulu en Chrome con https para usar el afinador; los tonos de referencia sí funcionan.</div>'));
  }

  async function startMic() {
    try {
      an = await openMic();
    } catch (e) {
      controls.prepend(h(`<div class="notice">No pude acceder al micrófono. Revisa el permiso en Chrome (candado de la barra de dirección → Permisos → Micrófono) y vuelve a intentarlo.</div>`));
      return;
    }
    running = true;
    keepAwake(true);
    micBtn.textContent = '■ Detener micrófono';
    micBtn.classList.add('on');
    timer = setInterval(loop, 50);
  }
  function stopMic() {
    if (!running) return;
    running = false;
    clearInterval(timer);
    closeMic();
    keepAwake(false);
    micBtn.textContent = '🎤 Activar micrófono';
    micBtn.classList.remove('on');
    noteEl.textContent = '–';
    hzEl.textContent = 'Micrófono apagado';
    msgEl.textContent = '';
    needle.style.transform = 'rotate(0deg)';
    panel.classList.remove('intune');
  }
  micBtn.addEventListener('click', () => (running ? stopMic() : startMic()));

  let silentFrames = 0;
  function loop() {
    const r = detectPitch(an, tuningKey === 'baritone' ? 90 : 120, 1000);
    if (!r.freq) {
      if (++silentFrames > 12) { hzEl.textContent = 'Toca una cuerda'; msgEl.textContent = ''; hist.length = 0; }
      holdSince = 0;
      return;
    }
    silentFrames = 0;
    hist.push(r.freq);
    if (hist.length > 5) hist.shift();
    const f = [...hist].sort((a, b) => a - b)[Math.floor(hist.length / 2)];
    const m = freqToMidi(f);
    const mids = TUNINGS[tuningKey].midis;
    let si = target;
    if (si === -1) {
      let best = 99;
      mids.forEach((tm, i) => { const d = Math.abs(m - tm); if (d < best) { best = d; si = i; } });
    }
    const cents = (m - mids[si]) * 100;
    const sol = getState().settings.solfege;
    const lbl = noteLabel(m, sol);
    const tl = noteLabel(mids[si], sol);
    noteEl.innerHTML = `${tl.name}<sub>${tl.oct}</sub>`;
    hzEl.textContent = `${f.toFixed(1)} Hz · oyes ${lbl.name}${lbl.oct} · ${cents > 0 ? '+' : ''}${Math.round(cents)} cents`;
    const clamped = Math.max(-50, Math.min(50, cents));
    needle.style.transform = `rotate(${(clamped / 50) * 60}deg)`;
    const inTune = Math.abs(cents) <= 5;
    panel.classList.toggle('intune', inTune);
    if (inTune) msgEl.textContent = '¡Afinada! 🌺';
    else if (cents < -50) msgEl.textContent = 'Muy grave: aprieta la clavija ⟳';
    else if (cents > 50) msgEl.textContent = 'Muy aguda: afloja la clavija ⟲';
    else if (cents < 0) msgEl.textContent = 'Un poco grave: aprieta despacio';
    else msgEl.textContent = 'Un poco aguda: afloja despacio';

    if (inTune) {
      if (holdString !== si) { holdString = si; holdSince = performance.now(); }
      else if (holdSince && performance.now() - holdSince > 700 && !tunedNow.has(si)) {
        tunedNow.add(si);
        chime(true); vibrate(40);
        noteTuned();
        if (tunedNow.size === mids.length) addXP(15, 'ukelele afinado');
        renderStrings();
      }
    } else { holdSince = 0; holdString = -1; }
  }

  return () => stopMic();
}
