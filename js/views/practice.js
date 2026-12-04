import { h, openSheet, vibrate } from '../ui.js';
import { patternPlayer } from '../components.js';
import { SONGS, PATTERNS } from '../data/music.js';
import { CHORD_BY_ID, CHORDS } from '../data/chords.js';
import { chordSVG, strumGlyph } from '../diagram.js';
import { Sequencer, click, strum, chuck, keepAwake, chime, getCtx } from '../audio.js';
import { getState, addXP, setBest, notePlayedChord } from '../progress.js';
import { startListening } from '../listen.js';
import { micSupported } from '../mic.js';

const PROGRESSIONS = [
  ['C'], ['C', 'Am'], ['C', 'F'], ['C', 'G', 'Am', 'F'], ['Am', 'F', 'C', 'G'], ['C', 'Am', 'F', 'G7'], ['A7', 'D7', 'E7', 'A7'], ['Am', 'Dm', 'E7', 'Am'],
];

export default function practice(root, { arg }) {
  let cleanup = () => {};
  let tab = arg && arg !== 'songs' && !SONGS.find(s => s.id === arg) ? arg : 'strum';
  if (arg === 'songs') tab = 'songs';
  root.appendChild(h(`<div class="view-head"><h2>Practicar</h2><p>Rasgueos, canciones con acompañamiento, metrónomo y el reto de un minuto.</p></div>`));
  const seg = h(`<div class="seg" role="group" aria-label="Tipo de práctica">
    <button data-t="strum">Rasgueo</button><button data-t="songs">Canciones</button><button data-t="metro">Metrónomo</button><button data-t="minute">Un minuto</button></div>`);
  root.appendChild(seg);
  const area = h('<div style="margin-top:14px"></div>');
  root.appendChild(area);

  function show(t) {
    cleanup();
    tab = t;
    seg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === t)));
    area.innerHTML = '';
    cleanup = ({ strum: strumTab, songs: songsTab, metro: metroTab, minute: minuteTab }[t] || strumTab)(area) || (() => {});
  }
  seg.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.t); });
  show(tab);

  // enlace directo a una canción
  const song = SONGS.find(s => s.id === arg);
  if (song) { show('songs'); openSong(song); }

  return () => cleanup();
}

function strumTab(area) {
  let chords = PROGRESSIONS[3];
  const pp = patternPlayer({ patternId: 'island', chords, bpm: 72, selectable: true });
  const pick = h(`<div class="panel"><b>Acordes para practicar</b>
    <div class="row" style="margin-top:10px">${PROGRESSIONS.map((p, i) => `<button class="btn ghost small" data-i="${i}" aria-pressed="${i === 3}">${p.map(c => CHORD_BY_ID[c].name).join(' – ')}</button>`).join('')}</div></div>`);
  pick.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    chords = PROGRESSIONS[+b.dataset.i];
    pick.querySelectorAll('button').forEach(x => { x.setAttribute('aria-pressed', String(x === b)); x.classList.toggle('sun', x === b); x.classList.toggle('ghost', x !== b); });
    pp.setChords(chords);
  });
  pick.querySelector('[data-i="3"]').classList.replace('ghost', 'sun');
  area.appendChild(pick);
  area.appendChild(pp.el);
  area.appendChild(h(`<div class="tip" style="margin-top:14px">Empieza con el botón 🔊 Guía activado para oír cómo suena. Cuando te salga, apágalo y toca solo con el metrónomo.</div>`));
  return () => pp.stop();
}

function songsTab(area) {
  const s = getState();
  const list = h(`<div class="song-list">${SONGS.map(sg => `<button class="song-item" data-id="${sg.id}">
    <span class="lv" style="background:${['', 'var(--lagoon)', 'var(--hibiscus)', 'var(--orchid)'][sg.level]}">${s.best['song_' + sg.id] ? '✓' : sg.level}</span>
    <span style="flex:1"><b>${sg.title}</b><span>${sg.origin}</span><br><span>${sg.chords.map(c => CHORD_BY_ID[c].name).join(' · ')} · ${sg.beats}/4</span></span></button>`).join('')}</div>`);
  list.addEventListener('click', e => { const b = e.target.closest('.song-item'); if (b) openSong(SONGS.find(x => x.id === b.dataset.id), () => { area.innerHTML = ''; songsTab(area); }); });
  area.appendChild(list);
  area.appendChild(h('<p class="small muted" style="margin-top:12px">Las canciones son tradicionales o de dominio público. Se muestran los acordes para acompañarlas mientras cantas o tarareas.</p>'));
}

export function openSong(song, onClosed) {
  let seq = null;
  const settings = getState().settings;
  const { body } = openSheet(song.title, { onClose: () => { stop(); onClosed && onClosed(); } });
  // línea de tiempo por corcheas
  const steps = [];
  song.bars.forEach((bar, bi) => bar.forEach(it => { for (let k = 0; k < it.b * 2; k++) steps.push({ c: it.c, bar: bi, first: k === 0 }); }));
  const countIn = song.beats * 2;
  let pattern = PATTERNS.find(p => p.id === song.pattern);
  if (pattern.beats !== song.beats) pattern = PATTERNS.find(p => p.beats === song.beats);
  let guide = true;

  const el = h(`<div>
    <div class="panel">
      <div class="small muted" style="margin-bottom:8px">${song.origin}</div>
      <div class="stage">
        <div class="now"><div class="dg"></div><div class="nm">–</div></div>
        <div class="next"><div class="small">Después</div><div class="dg"></div><div class="nm">–</div></div>
      </div>
      <div class="beat-count" aria-live="off"></div>
      <div class="progressline"><i></i></div>
      <div class="small muted bar-txt">Compás 0 de ${song.bars.length}</div>
    </div>
    <div class="panel">
      <div class="spread"><b>Rasgueo: ${pattern.name}</b><span class="small muted">${song.beats}/4</span></div>
      <div class="slots" style="grid-template-columns:repeat(${pattern.slots.length},1fr)">${pattern.slots.map(sl => `<div class="slot">${strumGlyph(sl)}</div>`).join('')}</div>
      <div class="bpm"><span class="small">Velocidad</span><input type="range" min="40" max="160" value="${song.bpm}" aria-label="Velocidad"><output>${song.bpm} bpm</output></div>
      <div class="row" style="margin-top:12px">
        <button class="btn big play" style="flex:1">▶ Empezar</button>
        <button class="btn ghost small guide">🔊 Guía</button>
      </div>
    </div>
  </div>`);
  body.appendChild(el);
  const nowDg = el.querySelector('.now .dg'), nowNm = el.querySelector('.now .nm');
  const nextDg = el.querySelector('.next .dg'), nextNm = el.querySelector('.next .nm');
  const beatEl = el.querySelector('.beat-count');
  const prog = el.querySelector('.progressline i');
  const barTxt = el.querySelector('.bar-txt');
  const slots = [...el.querySelectorAll('.slot')];
  const range = el.querySelector('input');
  const out = el.querySelector('output');
  const playBtn = el.querySelector('.play');
  const guideBtn = el.querySelector('.guide');
  range.addEventListener('input', () => { out.textContent = `${range.value} bpm`; if (seq) seq.bpm = +range.value; });
  guideBtn.addEventListener('click', () => { guide = !guide; guideBtn.textContent = guide ? '🔊 Guía' : '🔇 Guía'; });

  let shownChord = null;
  function showChord(i) {
    const cur = steps[i]?.c;
    let j = i; while (j < steps.length && steps[j].c === cur) j++;
    const nxt = steps[j]?.c;
    if (cur !== shownChord) {
      shownChord = cur;
      const c = CHORD_BY_ID[cur];
      nowDg.innerHTML = chordSVG(c, { lefty: settings.lefty, solfege: settings.solfege });
      nowNm.textContent = c.name;
      const n = nxt ? CHORD_BY_ID[nxt] : null;
      nextDg.innerHTML = n ? chordSVG(n, { lefty: settings.lefty, solfege: settings.solfege }) : '';
      nextNm.textContent = n ? n.name : 'Fin';
    }
  }
  showChord(0);

  function start() {
    getCtx();
    const n = pattern.slots.length;
    seq = new Sequencer({
      bpm: +range.value, stepsPerBeat: 2,
      onStep: (step, t) => {
        if (step < countIn) { if (step % 2 === 0) click(t, step === 0, 0.5); return; }
        const i = step - countIn;
        if (i >= steps.length) return;
        const slot = pattern.slots[i % n];
        if (i % 2 === 0) click(t, i % (song.beats * 2) === 0, 0.25);
        if (guide) {
          if (slot === 'D' || slot === 'U') {
            let gap = 1; while (gap < n && pattern.slots[(i + gap) % n] === '-') gap++;
            strum(steps[i].c, slot, t, 0.25, seq.stepDur * gap * 0.95);
          } else if (slot === 'X') chuck(t);
        }
      },
      onVisual: step => {
        if (step < countIn) {
          if (step % 2 === 0) beatEl.textContent = `${song.beats - step / 2}…`;
          return;
        }
        const i = step - countIn;
        if (i >= steps.length) { finish(); return; }
        if (i % 2 === 0) beatEl.textContent = String((i / 2) % song.beats + 1);
        slots.forEach((sl, k) => sl.classList.toggle('on', k === i % n));
        showChord(i);
        prog.style.width = `${(i / steps.length) * 100}%`;
        barTxt.textContent = `Compás ${steps[i].bar + 1} de ${song.bars.length}`;
      },
    });
    seq.start();
    keepAwake(true);
    playBtn.textContent = '■ Detener';
    playBtn.classList.add('sun');
  }
  function stop() {
    if (seq) seq.stop();
    seq = null;
    keepAwake(false);
    playBtn.textContent = '▶ Empezar';
    playBtn.classList.remove('sun');
    slots.forEach(sl => sl.classList.remove('on'));
    beatEl.textContent = '';
  }
  function finish() {
    stop();
    prog.style.width = '100%';
    beatEl.textContent = '¡Bravo! 🎉';
    chime(true);
    song.chords.forEach(c => notePlayedChord(c));
    const first = setBest('song_' + song.id, 1);
    const count = Object.keys(getState().best).filter(k => k.startsWith('song_')).length;
    setBest('songs', count);
    addXP(first ? 25 : 5, first ? 'canción completada' : 'canción repasada');
    shownChord = null; showChord(0);
  }
  playBtn.addEventListener('click', () => (seq ? stop() : start()));
}

function metroTab(area) {
  let bpm = 80, beats = 4, seq = null;
  const taps = [];
  const el = h(`<div class="panel">
    <div class="big-bpm">${bpm}</div><div class="small muted" style="text-align:center">pulsos por minuto</div>
    <div class="metro-dots"></div>
    <div class="row center">
      <button class="btn ghost small" data-d="-5">−5</button><button class="btn ghost small" data-d="-1">−1</button>
      <button class="btn ghost small" data-d="1">+1</button><button class="btn ghost small" data-d="5">+5</button>
    </div>
    <div class="bpm" style="margin:14px 0"><input type="range" min="30" max="220" value="${bpm}" aria-label="Pulsos por minuto"></div>
    <div class="seg" role="group" aria-label="Tiempos por compás">${[2, 3, 4, 6].map(b => `<button data-b="${b}" aria-pressed="${b === 4}">${b}/4</button>`).join('')}</div>
    <div class="row" style="margin-top:14px">
      <button class="btn big play" style="flex:2">▶ Iniciar</button>
      <button class="btn ghost big tap" style="flex:1">Marcar</button>
    </div>
    <p class="small muted" style="margin:10px 0 0">Toca <b>Marcar</b> al ritmo de una canción para descubrir su velocidad.</p>
  </div>`);
  area.appendChild(el);
  const big = el.querySelector('.big-bpm'), range = el.querySelector('input'), dots = el.querySelector('.metro-dots'), playBtn = el.querySelector('.play');
  const name = b => (b < 60 ? 'Lento' : b < 90 ? 'Tranquilo' : b < 120 ? 'Moderado' : b < 160 ? 'Rápido' : 'Muy rápido');
  function setBpm(v) {
    bpm = Math.max(30, Math.min(220, Math.round(v)));
    big.textContent = bpm; range.value = bpm;
    big.title = name(bpm);
    if (seq) seq.bpm = bpm;
  }
  function renderDots() { dots.innerHTML = Array.from({ length: beats }, (_, i) => `<i class="${i === 0 ? 'first' : ''}"></i>`).join(''); }
  renderDots();
  el.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => setBpm(bpm + +b.dataset.d)));
  range.addEventListener('input', () => setBpm(+range.value));
  el.querySelector('.seg').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    beats = +b.dataset.b;
    el.querySelectorAll('.seg button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    renderDots();
  });
  el.querySelector('.tap').addEventListener('click', () => {
    const now = performance.now();
    if (taps.length && now - taps[taps.length - 1] > 2000) taps.length = 0;
    taps.push(now);
    if (taps.length > 6) taps.shift();
    if (taps.length >= 3) {
      const iv = (taps[taps.length - 1] - taps[0]) / (taps.length - 1);
      setBpm(60000 / iv);
    }
    click(0, false, 0.4);
  });
  function stop() { if (seq) seq.stop(); seq = null; keepAwake(false); playBtn.textContent = '▶ Iniciar'; playBtn.classList.remove('sun'); [...dots.children].forEach(d => d.classList.remove('on')); }
  playBtn.addEventListener('click', () => {
    if (seq) return stop();
    seq = new Sequencer({
      bpm, stepsPerBeat: 1,
      onStep: (s, t) => click(t, s % beats === 0, 0.6),
      onVisual: s => [...dots.children].forEach((d, i) => d.classList.toggle('on', i === s % beats)),
    });
    seq.start(); keepAwake(true);
    playBtn.textContent = '■ Detener'; playBtn.classList.add('sun');
  });
  return stop;
}

function minuteTab(area) {
  const easy = CHORDS.filter(c => c.level <= 2);
  let a = 'C', b = 'Am', running = false, count = 0, endAt = 0, raf = 0, stopListen = null, useMic = false;
  const el = h(`<div>
    <div class="panel">
      <b>Elige dos acordes</b>
      <div class="row" style="margin-top:10px">
        <select class="pick" style="flex:1" data-w="a" aria-label="Primer acorde">${easy.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}</select>
        <span>⇄</span>
        <select class="pick" style="flex:1" data-w="b" aria-label="Segundo acorde">${easy.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}</select>
      </div>
      <div class="row center" style="margin-top:12px;gap:16px"><div class="da" style="width:100px"></div><div class="db" style="width:100px"></div></div>
      <label class="setting" style="border:0;padding-bottom:0"><span><b>Contar con el micrófono</b><br><span class="small muted">Ukulu escucha y cuenta cada cambio solo</span></span>
        <span class="switch"><input type="checkbox" class="usemic" ${micSupported() ? '' : 'disabled'}><span></span></span></label>
    </div>
    <div class="panel game-stage">
      <svg class="timer-ring" viewBox="0 0 170 170"><circle class="bg" cx="85" cy="85" r="70"/><circle class="fg" cx="85" cy="85" r="70" stroke-dasharray="${2 * Math.PI * 70}" stroke-dashoffset="0"/><text x="85" y="100">60</text></svg>
      <div class="beat-count count">0 cambios</div>
      <div class="small muted target"></div>
      <button class="btn big sun go" style="margin-top:12px">Empezar el minuto</button>
      <button class="btn big big-tap tapper hidden" style="margin-top:12px">¡Cambié!</button>
      <p class="small muted best" style="margin-top:10px"></p>
    </div>
  </div>`);
  area.appendChild(el);
  const selA = el.querySelector('[data-w=a]'), selB = el.querySelector('[data-w=b]');
  selA.value = a; selB.value = b;
  const fg = el.querySelector('.fg'), txt = el.querySelector('.timer-ring text'), cnt = el.querySelector('.count');
  const goBtn = el.querySelector('.go'), tapBtn = el.querySelector('.tapper'), bestEl = el.querySelector('.best'), targetEl = el.querySelector('.target');
  const C = 2 * Math.PI * 70;
  const key = () => `minute_${a}_${b}`;
  function renderPair() {
    const st = getState();
    el.querySelector('.da').innerHTML = chordSVG(CHORD_BY_ID[a], { lefty: st.settings.lefty });
    el.querySelector('.db').innerHTML = chordSVG(CHORD_BY_ID[b], { lefty: st.settings.lefty });
    const best = st.best[key()];
    bestEl.textContent = best ? `Tu récord con ${CHORD_BY_ID[a].name} ⇄ ${CHORD_BY_ID[b].name}: ${best} cambios` : 'Meta para principiantes: 30 cambios en un minuto.';
  }
  renderPair();
  selA.addEventListener('change', () => { a = selA.value; renderPair(); });
  selB.addEventListener('change', () => { b = selB.value; renderPair(); });
  el.querySelector('.usemic').addEventListener('change', e => { useMic = e.target.checked; });

  const current = () => (count % 2 === 0 ? b : a); // empiezas en A y cambias a B
  function bump() {
    count++;
    cnt.textContent = `${count} cambio${count === 1 ? '' : 's'}`;
    targetEl.textContent = `Ahora: ${CHORD_BY_ID[count % 2 === 0 ? a : b].name}`;
    vibrate(12);
  }
  async function begin() {
    if (a === b) { targetEl.textContent = 'Elige dos acordes distintos.'; return; }
    count = 0; running = true;
    cnt.textContent = '0 cambios';
    targetEl.textContent = `Empieza en ${CHORD_BY_ID[a].name}`;
    goBtn.classList.add('hidden');
    if (useMic) {
      try {
        stopListen = await startListening({ getTarget: current, onMatch: () => bump() });
        // el primer acorde (A) cuenta como punto de partida
      } catch (e) { useMic = false; }
    }
    if (!useMic) tapBtn.classList.remove('hidden');
    keepAwake(true);
    endAt = performance.now() + 60000;
    const tick = () => {
      const left = Math.max(0, endAt - performance.now());
      txt.textContent = Math.ceil(left / 1000);
      fg.style.strokeDashoffset = String(C * (1 - left / 60000));
      if (left <= 0) return end();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
  function end() {
    running = false;
    cancelAnimationFrame(raf);
    stopListen && stopListen(); stopListen = null;
    keepAwake(false);
    tapBtn.classList.add('hidden');
    goBtn.classList.remove('hidden');
    goBtn.textContent = 'Otra vez';
    const rec = setBest(key(), count);
    setBest('minute', count);
    chime(true);
    targetEl.textContent = rec && count > 0 ? '¡Nuevo récord!' : 'Tiempo. Mañana lo superas.';
    if (count > 0) addXP(Math.min(20, 5 + Math.floor(count / 3)), 'minuto de cambios');
    [a, b].forEach(notePlayedChord);
    renderPair();
  }
  goBtn.addEventListener('click', begin);
  tapBtn.addEventListener('click', () => running && bump());
  return () => { cancelAnimationFrame(raf); stopListen && stopListen(); keepAwake(false); };
}
