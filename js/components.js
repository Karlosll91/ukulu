// Piezas interactivas compartidas entre lecciones y prácticas.
import { h, vibrate } from './ui.js';
import { chordSVG, strumGlyph } from './diagram.js';
import { CHORD_BY_ID, STRING_NAMES, STRING_SOLFEGE, OPEN_MIDI } from './data/chords.js';
import { PATTERNS, MELODIES } from './data/music.js';
import { strum, chuck, click, playMidi, Sequencer, keepAwake } from './audio.js';
import { getState, notePlayedChord } from './progress.js';

const settings = () => getState().settings;

export function chordTile(id, { onPlay } = {}) {
  const c = CHORD_BY_ID[id];
  const el = h(`<button class="inline-chord" aria-label="Escuchar ${c.full}">
    ${chordSVG(c, { lefty: settings().lefty, solfege: settings().solfege })}
    <div class="nm">${c.name}</div><div class="fl">${c.full}</div><div class="hint">Toca para escuchar</div></button>`);
  el.addEventListener('click', () => { strum(c, 'D'); notePlayedChord(id); vibrate(15); onPlay && onPlay(c); });
  return el;
}

export function stringsBlock() {
  const names = STRING_NAMES, sol = STRING_SOLFEGE;
  const el = h(`<div class="strings">${names.map((n, i) => `<button class="string-btn" data-i="${i}"><span class="n">${n}</span><span class="s">${sol[i]}</span></button>`).join('')}</div>`);
  el.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    playMidi(OPEN_MIDI[+b.dataset.i], 0, 0.55);
    b.classList.remove('ring'); void b.offsetWidth; b.classList.add('ring');
  });
  return el;
}

const COUNT4 = ['1', 'y', '2', 'y', '3', 'y', '4', 'y'];
const COUNT3 = ['1', 'y', '2', 'y', '3', 'y'];

// Reproductor de rasgueo: muestra flechas, cuenta y acompaña con el sonido
export function patternPlayer({ patternId = 'down4', chords = ['C'], bpm = 70, selectable = false, onBar } = {}) {
  let pat = PATTERNS.find(p => p.id === patternId);
  let seq = null;
  let withStrum = true;
  const el = h(`<div class="pattern">
    <div class="spread"><b class="pname"></b><span class="small muted pbeats"></span></div>
    ${selectable ? `<select class="pick" style="margin-top:10px" aria-label="Patrón">${PATTERNS.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}</select>` : ''}
    <p class="small muted pdesc" style="margin:8px 0 0"></p>
    <div class="slots"></div>
    <div class="chord-strip"></div>
    <div class="bpm" style="margin-top:12px"><span class="small">Lento</span><input type="range" min="40" max="160" value="${bpm}" aria-label="Velocidad"><output>${bpm} bpm</output></div>
    <div class="row" style="margin-top:12px">
      <button class="btn play" style="flex:1">▶ Tocar conmigo</button>
      <button class="btn ghost small mute" aria-pressed="false" title="Solo metrónomo">🔊 Guía</button>
    </div></div>`);
  const slotsEl = el.querySelector('.slots');
  const stripEl = el.querySelector('.chord-strip');
  const range = el.querySelector('input[type=range]');
  const out = el.querySelector('output');
  const playBtn = el.querySelector('.play');
  const muteBtn = el.querySelector('.mute');

  function renderPattern() {
    el.querySelector('.pname').textContent = pat.name;
    el.querySelector('.pbeats').textContent = `${pat.beats}/4`;
    el.querySelector('.pdesc').textContent = pat.desc;
    const count = pat.beats === 3 ? COUNT3 : COUNT4;
    slotsEl.style.gridTemplateColumns = `repeat(${pat.slots.length}, 1fr)`;
    slotsEl.innerHTML = pat.slots.map((s, i) => `<div class="slot">${strumGlyph(s)}<span class="cnt">${count[i]}</span></div>`).join('');
    stripEl.innerHTML = chords.map(c => `<span>${CHORD_BY_ID[c]?.name || c}</span>`).join('');
  }
  renderPattern();
  if (selectable) {
    const sel = el.querySelector('select');
    sel.value = pat.id;
    sel.addEventListener('change', () => { stop(); pat = PATTERNS.find(p => p.id === sel.value); renderPattern(); });
  }
  range.addEventListener('input', () => { out.textContent = `${range.value} bpm`; if (seq) seq.bpm = +range.value; });
  muteBtn.addEventListener('click', () => {
    withStrum = !withStrum;
    muteBtn.textContent = withStrum ? '🔊 Guía' : '🔇 Guía';
    muteBtn.setAttribute('aria-pressed', String(!withStrum));
  });

  function start() {
    const n = pat.slots.length;
    seq = new Sequencer({
      bpm: +range.value, stepsPerBeat: 2,
      onStep: (step, t) => {
        const i = step % n;
        const bar = Math.floor(step / n);
        const chord = chords[bar % chords.length];
        if (i % 2 === 0) click(t, i === 0, 0.35);
        const s = pat.slots[i];
        if (withStrum) {
          if (s === 'D' || s === 'U') {
            let gap = 1;
            while (gap < n && pat.slots[(i + gap) % n] === '-') gap++;
            strum(chord, s, t, 0.26, seq.stepDur * gap * 0.95);
          }
          else if (s === 'X') chuck(t);
        }
      },
      onVisual: step => {
        const i = step % n;
        const bar = Math.floor(step / n);
        [...slotsEl.children].forEach((c, k) => c.classList.toggle('on', k === i));
        [...stripEl.children].forEach((c, k) => c.classList.toggle('on', k === bar % chords.length));
        if (i === 0) {
          const cur = stripEl.children[bar % chords.length];
          cur && cur.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
          onBar && onBar(bar);
        }
      },
    });
    seq.start();
    keepAwake(true);
    playBtn.textContent = '■ Detener';
    playBtn.classList.add('sun');
    chords.forEach(c => notePlayedChord(c));
  }
  function stop() {
    if (seq) seq.stop();
    seq = null;
    keepAwake(false);
    playBtn.textContent = '▶ Tocar conmigo';
    playBtn.classList.remove('sun');
    [...slotsEl.children].forEach(c => c.classList.remove('on'));
    [...stripEl.children].forEach(c => c.classList.remove('on'));
  }
  playBtn.addEventListener('click', () => (seq ? stop() : start()));
  return { el, stop, setChords(cs) { chords = cs; renderPattern(); } };
}

// Tablatura con reproducción nota por nota
export function tabPlayer(id) {
  const mel = MELODIES[id];
  const names = settings().solfege ? STRING_SOLFEGE : STRING_NAMES;
  // filas de arriba a abajo: A E C G (como en las tablaturas)
  const rows = [3, 2, 1, 0];
  const cols = mel.notes.map(nt => `<div class="tab-col" style="width:${28 + nt.d * 8}px">${rows.map(r => `<div class="tab-cell">${nt.s === r ? `<b>${nt.f}</b>` : ''}</div>`).join('')}</div>`).join('');
  const el = h(`<div class="tab">
    <div class="spread" style="margin-bottom:8px"><b>${mel.title}</b><button class="btn small play">▶ Escuchar</button></div>
    <div class="tab-grid"><div class="tab-col label">${rows.map(r => `<div>${names[r]}</div>`).join('')}</div>${cols}</div>
  </div>`);
  const colEls = [...el.querySelectorAll('.tab-col:not(.label)')];
  let timers = [];
  const btn = el.querySelector('.play');
  function stop() { timers.forEach(clearTimeout); timers = []; colEls.forEach(c => c.classList.remove('on')); btn.textContent = '▶ Escuchar'; }
  btn.addEventListener('click', () => {
    if (timers.length) return stop();
    btn.textContent = '■ Detener';
    const beat = 60 / mel.bpm * 1000;
    let t = 0;
    mel.notes.forEach((nt, i) => {
      timers.push(setTimeout(() => {
        playMidi(OPEN_MIDI[nt.s] + nt.f, 0, 0.55);
        colEls.forEach((c, k) => c.classList.toggle('on', k === i));
        colEls[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
      }, t));
      t += nt.d * beat;
    });
    timers.push(setTimeout(stop, t + 300));
  });
  return { el, stop };
}

// Ukelele interactivo con sus partes
const PARTS = {
  clavijero: ['Clavijero', 'La cabeza del ukelele. Aquí se enrollan las cuerdas.'],
  clavijas: ['Clavijas', 'Se giran para tensar o aflojar cada cuerda y así afinarla.'],
  cejuela: ['Cejuela', 'La pieza blanca que separa las cuerdas y marca el inicio del mástil.'],
  mastil: ['Mástil', 'El brazo largo donde tu mano izquierda forma los acordes.'],
  trastes: ['Trastes', 'Barritas de metal. Presionar entre ellas cambia la nota de la cuerda.'],
  cuerpo: ['Caja', 'El cuerpo hueco que amplifica el sonido, como un pequeño parlante de madera.'],
  boca: ['Boca', 'El agujero por donde sale el sonido.'],
  puente: ['Puente', 'Sujeta las cuerdas al cuerpo y transmite su vibración a la tapa.'],
  cuerdas: ['Cuerdas', 'Cuatro cuerdas de nailon: Sol, Do, Mi y La.'],
};

export function anatomyBlock() {
  const el = h(`<div class="anatomy">
  <svg viewBox="0 0 300 420" aria-label="Partes del ukelele">
    <g class="part" data-p="clavijero"><path d="M128 8h44l6 62h-56z" fill="#6E4428"/></g>
    <g class="part" data-p="clavijas">
      <circle cx="112" cy="26" r="9" fill="#D9D2C5"/><circle cx="112" cy="54" r="9" fill="#D9D2C5"/>
      <circle cx="188" cy="26" r="9" fill="#D9D2C5"/><circle cx="188" cy="54" r="9" fill="#D9D2C5"/>
      <path d="M121 26h10M121 54h10M169 26h10M169 54h10" stroke="#B8AE9C" stroke-width="5"/></g>
    <g class="part" data-p="cuerpo"><path d="M150 206c-48 0-62 30-54 62-30 14-42 44-34 74 10 40 50 64 88 64s78-24 88-64c8-30-4-60-34-74 8-32-6-62-54-62z" fill="#E7A54A"/></g>
    <g class="part" data-p="boca"><circle cx="150" cy="272" r="24" fill="#4A2D18"/></g>
    <g class="part" data-p="puente"><rect x="118" y="344" width="64" height="12" rx="4" fill="#5E3B24"/></g>
    <g class="part" data-p="mastil"><rect x="132" y="76" width="36" height="140" fill="#8A5A3B"/></g>
    <g class="part" data-p="trastes"><path d="M132 100h36M132 122h36M132 142h36M132 160h36M132 176h36M132 190h36M132 203h36" stroke="#D7D2C8" stroke-width="2.5"/>
      <path d="M126 100h48M126 122h48M126 142h48M126 160h48M126 176h48M126 190h48M126 203h48" stroke="transparent" stroke-width="9"/></g>
    <g class="part" data-p="cejuela"><rect x="128" y="70" width="44" height="6" rx="2" fill="#F5F1E6"/><rect x="124" y="66" width="52" height="14" fill="transparent"/></g>
    <g class="part" data-p="cuerdas"><path d="M139 72V348M146.3 72V348M153.6 72V348M161 72V348" stroke="#fff" stroke-width="1.6" pointer-events="none"/><rect x="132" y="298" width="36" height="44" fill="transparent"/></g>
  </svg>
  <div class="caption"><b>Toca una parte</b><br><span class="muted small">Explora el ukelele pieza por pieza.</span></div></div>`);
  const cap = el.querySelector('.caption');
  el.querySelector('svg').addEventListener('click', e => {
    const g = e.target.closest('.part');
    if (!g) return;
    el.querySelectorAll('.part').forEach(p => p.classList.toggle('on', p === g));
    const [t, d] = PARTS[g.dataset.p];
    cap.innerHTML = `<b>${t}</b><br>${d}`;
    if (g.dataset.p === 'cuerdas') strum('C', 'D');
  });
  return el;
}
