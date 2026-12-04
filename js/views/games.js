import { h, openSheet, vibrate, shuffle, pick, confetti } from '../ui.js';
import { CHORDS, CHORD_BY_ID, OPEN_MIDI, STRING_NAMES, STRING_SOLFEGE } from '../data/chords.js';
import { chordSVG } from '../diagram.js';
import { strum, playMidi, chime } from '../audio.js';
import { getState, addXP, setBest, notePlayedChord } from '../progress.js';
import { startListening } from '../listen.js';
import { micSupported } from '../mic.js';

const GAMES = [
  { id: 'quiz', cls: 'g1', title: '¿Qué acorde es?', desc: 'Mira el diagrama y adivina el nombre. Tienes 3 vidas.', bestLabel: v => `Mejor racha: ${v}`, art: 'quiz' },
  { id: 'build', cls: 'g2', title: 'Dedos en su lugar', desc: 'Pon los dedos en el diapasón para formar el acorde.', bestLabel: v => `Récord: ${v}/8`, art: 'build' },
  { id: 'ear', cls: 'g3', title: 'Oído musical', desc: 'Escucha y responde: ¿qué cuerda o acorde sonó?', bestLabel: v => `Récord: ${v}/10`, art: 'ear' },
  { id: 'listen', cls: 'g4', title: 'Escúchame tocar', desc: 'Toca el acorde que te pido en tu ukelele. El micrófono te califica.', bestLabel: v => `Récord: ${v}/6`, art: 'mic' },
  { id: 'minute', cls: 'g5 wide', title: 'Reto de un minuto', desc: '¿Cuántos cambios de acorde logras en 60 segundos? El mejor ejercicio para soltar la mano.', bestLabel: v => `Récord: ${v} cambios`, art: 'clock' },
];

const ART = {
  quiz: '<svg class="art" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/></svg>',
  build: '<svg class="art" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="10" cy="10" r="2" fill="#fff"/><circle cx="14" cy="15" r="2" fill="#fff"/></svg>',
  ear: '<svg class="art" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M6 8.5a6 6 0 0 1 12 0c0 6-6 6-6 11a3 3 0 0 1-6 0"/><path d="M15 8.5a3 3 0 0 0-6 0"/></svg>',
  mic: '<svg class="art" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 19v3"/></svg>',
  clock: '<svg class="art" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/></svg>',
};

export default function games(root, { go }) {
  const s = getState();
  root.appendChild(h(`<div class="view-head"><h2>Jugar</h2><p>Juegos cortos para memorizar acordes, entrenar el oído y ganar XP.</p></div>`));
  const grid = h('<div class="games"></div>');
  GAMES.forEach(g => {
    const best = s.best[g.id];
    const t = h(`<button class="game-tile ${g.cls}">${ART[g.art]}<div><h3>${g.title}</h3><p>${g.desc}</p></div>${best !== undefined ? `<span class="best">${g.bestLabel(best)}</span>` : ''}</button>`);
    t.addEventListener('click', () => {
      if (g.id === 'minute') return go('practice:minute');
      const runner = { quiz: quizGame, build: buildGame, ear: earGame, listen: listenGame }[g.id];
      let stop = () => {};
      const { body } = openSheet(g.title, { onClose: () => { stop(); go('games'); } });
      stop = runner(body) || (() => {});
    });
    grid.appendChild(t);
  });
  root.appendChild(grid);
}

const opts = () => ({ lefty: getState().settings.lefty, solfege: getState().settings.solfege });

// ---------- ¿Qué acorde es? ----------
function quizGame(body) {
  let streakN = 0, lives = 3, current = null, locked = false;
  const el = h(`<div class="game-stage">
    <div class="game-hud"><span class="pill lives">❤️❤️❤️</span><span class="pill score">Racha 0</span></div>
    <div class="quiz-diagram"></div>
    <div class="options"></div>
    <p class="small muted fb" style="min-height:1.5em;margin-top:12px"></p>
  </div>`);
  body.appendChild(el);
  const dg = el.querySelector('.quiz-diagram'), op = el.querySelector('.options'), fb = el.querySelector('.fb');
  function pool() { const lvl = streakN < 6 ? 1 : streakN < 14 ? 2 : streakN < 22 ? 3 : 4; return CHORDS.filter(c => c.level <= lvl); }
  function next() {
    locked = false;
    const p = pool();
    let c; do { c = pick(p); } while (current && c.id === current.id && p.length > 1);
    current = c;
    const wrong = shuffle(p.filter(x => x.id !== c.id)).slice(0, 3);
    dg.innerHTML = chordSVG(c, opts());
    op.innerHTML = shuffle([c, ...wrong]).map(x => `<button class="opt" data-id="${x.id}">${x.name}<small>${x.full}</small></button>`).join('');
    fb.textContent = 'Toca el nombre correcto';
  }
  op.addEventListener('click', e => {
    const b = e.target.closest('.opt');
    if (!b || locked) return;
    locked = true;
    if (b.dataset.id === current.id) {
      b.classList.add('right');
      streakN++;
      strum(current, 'D');
      vibrate(15);
      fb.textContent = '¡Correcto!';
      notePlayedChord(current.id);
      setTimeout(next, 650);
    } else {
      b.classList.add('wrong');
      op.querySelector(`[data-id="${current.id}"]`).classList.add('right');
      lives--;
      chime(false); vibrate([20, 40, 20]);
      fb.textContent = `Era ${current.full}.`;
      if (lives <= 0) return setTimeout(over, 1100);
      setTimeout(next, 1300);
    }
    el.querySelector('.lives').textContent = '❤️'.repeat(lives) + '🤍'.repeat(3 - lives);
    el.querySelector('.score').textContent = `Racha ${streakN}`;
  });
  function over() {
    const rec = setBest('quiz', streakN);
    if (streakN) addXP(Math.min(30, streakN * 2), 'juego de acordes');
    if (rec && streakN >= 5) confetti();
    dg.innerHTML = '';
    op.innerHTML = '';
    fb.innerHTML = `<b style="font-size:1.2rem;color:var(--koa)">Racha final: ${streakN}</b><br>${rec ? '¡Nuevo récord!' : `Tu récord: ${getState().best.quiz}`}`;
    const again = h('<button class="btn big sun" style="margin-top:12px">Jugar otra vez</button>');
    again.addEventListener('click', () => { again.remove(); streakN = 0; lives = 3; el.querySelector('.lives').textContent = '❤️❤️❤️'; el.querySelector('.score').textContent = 'Racha 0'; next(); });
    el.appendChild(again);
  }
  next();
}

// ---------- Dedos en su lugar ----------
function buildGame(body) {
  const ROUNDS = 8;
  let round = 0, score = 0, target = null, dots = [0, 0, 0, 0], checked = false;
  const order = shuffle(CHORDS.filter(c => c.level <= 2 && c.frets.some(f => f > 0))).slice(0, ROUNDS);
  const el = h(`<div class="game-stage">
    <div class="game-hud"><span class="pill rnd">1/${ROUNDS}</span><span class="pill sc">⭐ 0</span></div>
    <h2 class="ask" style="font-size:2.2rem"></h2><div class="small muted full"></div>
    <div class="quiz-diagram board" style="max-width:220px;margin-top:10px"></div>
    <p class="small muted">Toca un traste para poner un dedo; toca otra vez para quitarlo. Sin dedo = cuerda al aire.</p>
    <div class="row center"><button class="btn ghost clear">Borrar</button><button class="btn sun check">Comprobar</button></div>
    <p class="fb" style="min-height:1.5em;margin-top:10px;font-weight:600"></p>
  </div>`);
  body.appendChild(el);
  const board = el.querySelector('.board'), fb = el.querySelector('.fb'), checkBtn = el.querySelector('.check');
  function draw(showAnswer = false) {
    board.innerHTML = showAnswer ? chordSVG(target, opts()) : chordSVG(null, { ...opts(), interactive: true, dots });
  }
  function next() {
    if (round >= ROUNDS) return over();
    target = order[round];
    dots = [0, 0, 0, 0]; checked = false;
    el.querySelector('.ask').textContent = target.name;
    el.querySelector('.full').textContent = target.full;
    el.querySelector('.rnd').textContent = `${round + 1}/${ROUNDS}`;
    checkBtn.textContent = 'Comprobar';
    fb.textContent = '';
    draw();
  }
  board.addEventListener('click', e => {
    const r = e.target.closest('.cd-hit');
    if (!r || checked) return;
    const s = +r.dataset.s, f = +r.dataset.f;
    dots[s] = dots[s] === f ? 0 : f;
    playMidi(OPEN_MIDI[s] + dots[s], 0, 0.45);
    draw();
  });
  el.querySelector('.clear').addEventListener('click', () => { if (!checked) { dots = [0, 0, 0, 0]; draw(); } });
  checkBtn.addEventListener('click', () => {
    if (checked) { round++; return next(); }
    checked = true;
    const ok = dots.every((f, i) => f === target.frets[i]);
    if (ok) { score++; fb.innerHTML = '<span style="color:var(--leaf)">¡Perfecto! Así se forma.</span>'; chime(true); vibrate(30); }
    else { fb.innerHTML = '<span style="color:var(--hibiscus)">Casi. Mira la forma correcta.</span>'; chime(false); }
    strum(target, 'D');
    notePlayedChord(target.id);
    draw(true);
    el.querySelector('.sc').textContent = `⭐ ${score}`;
    checkBtn.textContent = round + 1 >= ROUNDS ? 'Ver resultado' : 'Siguiente';
  });
  function over() {
    const rec = setBest('build', score);
    addXP(score * 3 + 2, 'dedos en su lugar');
    el.innerHTML = `<h2 style="margin-top:20px">${score} de ${ROUNDS}</h2><p class="muted">${score === ROUNDS ? '¡Impecable! Tus dedos ya saben el camino.' : rec ? '¡Nuevo récord!' : 'Repite y verás cómo mejoras.'}</p>`;
    if (score === ROUNDS) confetti();
  }
  next();
}

// ---------- Oído musical ----------
function earGame(body) {
  const ROUNDS = 10;
  const MODES = {
    strings: { name: 'Cuerdas', hint: '¿Qué cuerda al aire sonó?' },
    quality: { name: 'Mayor o menor', hint: '¿Suena alegre (mayor) o nostálgico (menor)?' },
    chords: { name: 'Acordes', hint: '¿Cuál de estos acordes sonó?' },
  };
  let mode = 'strings', round = 0, score = 0, answer = null, play = () => {}, locked = false;
  const sol = getState().settings.solfege;
  const el = h(`<div class="game-stage">
    <div class="seg" role="group" aria-label="Modo">${Object.entries(MODES).map(([k, m]) => `<button data-m="${k}" aria-pressed="${k === mode}">${m.name}</button>`).join('')}</div>
    <div class="game-hud" style="margin-top:12px"><span class="pill rnd">1/${ROUNDS}</span><span class="pill sc">⭐ 0</span></div>
    <p class="hint muted"></p>
    <button class="btn big sun replay" style="min-height:90px;font-size:1.3rem">🔊 Escuchar de nuevo</button>
    <div class="options"></div>
    <p class="fb small" style="min-height:1.5em;margin-top:12px"></p>
  </div>`);
  body.appendChild(el);
  const op = el.querySelector('.options'), fb = el.querySelector('.fb');
  el.querySelector('.seg').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    mode = b.dataset.m;
    el.querySelectorAll('.seg button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    round = 0; score = 0; el.querySelector('.sc').textContent = '⭐ 0';
    next();
  });
  el.querySelector('.replay').addEventListener('click', () => play());
  function next() {
    locked = false;
    if (round >= ROUNDS) return over();
    el.querySelector('.rnd').textContent = `${round + 1}/${ROUNDS}`;
    el.querySelector('.hint').textContent = MODES[mode].hint;
    fb.textContent = '';
    let options;
    if (mode === 'strings') {
      const i = Math.floor(Math.random() * 4);
      answer = String(i);
      play = () => playMidi(OPEN_MIDI[i], 0, 0.6);
      options = [0, 1, 2, 3].map(k => ({ id: String(k), label: (sol ? STRING_SOLFEGE : STRING_NAMES)[k] }));
      // pista: primero las cuatro en orden, después la incógnita (solo en la primera ronda)
      if (round === 0) { [0, 1, 2, 3].forEach((k, j) => setTimeout(() => playMidi(OPEN_MIDI[k], 0, 0.45), j * 380)); setTimeout(play, 2000); }
      else play();
    } else if (mode === 'quality') {
      const c = pick(CHORDS.filter(x => (x.type === 'mayor' || x.type === 'menor') && x.level <= 3));
      answer = c.type;
      play = () => strum(c, 'D');
      options = [{ id: 'mayor', label: 'Mayor 😊' }, { id: 'menor', label: 'Menor 🌧️' }];
      play();
    } else {
      const set = shuffle(CHORDS.filter(x => x.level <= 2)).slice(0, 3);
      const c = pick(set);
      answer = c.id;
      play = () => strum(c, 'D');
      options = set.map(x => ({ id: x.id, label: x.name, sub: x.full }));
      play();
    }
    op.style.gridTemplateColumns = options.length === 4 ? '1fr 1fr' : options.length === 2 ? '1fr 1fr' : '1fr 1fr 1fr';
    op.innerHTML = options.map(o => `<button class="opt" data-id="${o.id}">${o.label}${o.sub ? `<small>${o.sub}</small>` : ''}</button>`).join('');
  }
  op.addEventListener('click', e => {
    const b = e.target.closest('.opt'); if (!b || locked) return;
    locked = true;
    if (b.dataset.id === answer) { b.classList.add('right'); score++; vibrate(15); fb.textContent = '¡Bien escuchado!'; }
    else {
      b.classList.add('wrong');
      op.querySelector(`[data-id="${answer}"]`)?.classList.add('right');
      chime(false); fb.textContent = 'Escucha otra vez la respuesta correcta.';
      setTimeout(play, 500);
    }
    el.querySelector('.sc').textContent = `⭐ ${score}`;
    round++;
    setTimeout(next, b.dataset.id === answer ? 900 : 2000);
  });
  function over() {
    const rec = setBest('ear', score);
    addXP(score * 2 + 2, 'oído musical');
    op.innerHTML = '';
    fb.innerHTML = `<b style="font-size:1.3rem;color:var(--koa)">${score} de ${ROUNDS}</b><br>${rec ? '¡Nuevo récord!' : 'Elige otro modo o juega de nuevo.'}`;
    if (score >= 9) confetti();
    const again = h('<button class="btn big" style="margin-top:12px">Jugar otra vez</button>');
    again.addEventListener('click', () => { again.remove(); round = 0; score = 0; el.querySelector('.sc').textContent = '⭐ 0'; next(); });
    el.appendChild(again);
  }
  next();
}

// ---------- Escúchame tocar ----------
function listenGame(body) {
  const ROUNDS = 6;
  if (!micSupported()) { body.appendChild(h('<div class="notice">Este navegador no permite usar el micrófono. Abre Ukulu en Chrome.</div>')); return; }
  const list = shuffle(CHORDS.filter(c => c.level <= 2)).slice(0, ROUNDS);
  let i = 0, score = 0, stopL = null, roundStart = 0, timer = 0;
  const el = h(`<div class="game-stage">
    <div class="game-hud"><span class="pill rnd">1/${ROUNDS}</span><span class="pill sc">⭐ 0</span></div>
    <p class="muted">Pon este acorde y rasguea varias veces:</p>
    <div class="quiz-diagram dg"></div>
    <h2 class="nm" style="font-size:2.6rem;margin-top:6px"></h2>
    <div class="listen-meter"><i></i></div>
    <div class="heard small"></div>
    <div class="row center" style="margin-top:12px"><button class="btn sun big startb">🎤 Empezar</button></div>
    <div class="row center" style="margin-top:8px"><button class="btn ghost small hear">🔊 Cómo suena</button><button class="btn ghost small skip hidden">Saltar</button></div>
  </div>`);
  body.appendChild(el);
  const meter = el.querySelector('.listen-meter i'), heard = el.querySelector('.heard');
  function show() {
    const c = list[i];
    el.querySelector('.dg').innerHTML = chordSVG(c, opts());
    el.querySelector('.nm').textContent = c.name;
    el.querySelector('.rnd').textContent = `${i + 1}/${ROUNDS}`;
    heard.textContent = stopL ? 'Escuchando…' : '';
    roundStart = performance.now();
  }
  function advance(ok) {
    if (ok) { score++; chime(true); vibrate(40); notePlayedChord(list[i].id); heard.innerHTML = `<b style="color:var(--leaf)">¡Sonó ${list[i].name}!</b>`; }
    el.querySelector('.sc').textContent = `⭐ ${score}`;
    i++;
    if (i >= ROUNDS) return setTimeout(over, 700);
    setTimeout(show, ok ? 900 : 100);
  }
  el.querySelector('.hear').addEventListener('click', () => strum(list[i], 'D'));
  el.querySelector('.skip').addEventListener('click', () => advance(false));
  el.querySelector('.startb').addEventListener('click', async e => {
    const btn = e.currentTarget;
    try {
      stopL = await startListening({
        getTarget: () => list[Math.min(i, ROUNDS - 1)].id,
        onLevel: l => { meter.style.width = `${Math.round(l * 100)}%`; },
        onHeard: top => { if (performance.now() - roundStart > 1000 && i < ROUNDS) heard.textContent = top ? `Oigo algo como ${CHORD_BY_ID[top.id].name}…` : 'Rasguea el acorde…'; },
        onMatch: () => { if (i < ROUNDS) advance(true); },
      });
      btn.parentElement.remove();
      el.querySelector('.skip').classList.remove('hidden');
      heard.textContent = 'Escuchando…';
    } catch (err) { heard.textContent = 'No pude usar el micrófono. Revisa el permiso en Chrome.'; }
  });
  function over() {
    stopL && stopL(); stopL = null;
    const rec = setBest('listen', score);
    addXP(score * 4 + 2, 'escúchame tocar');
    if (score >= 5) confetti();
    el.innerHTML = `<h2 style="margin-top:20px">${score} de ${ROUNDS}</h2><p class="muted">${rec ? '¡Nuevo récord!' : ''} Si un acorde no se reconoce, revisa que todas las cuerdas suenen limpias y que el ukelele esté afinado.</p>`;
  }
  show();
  return () => { stopL && stopL(); clearTimeout(timer); };
}
