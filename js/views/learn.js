import { h, openSheet, MASCOT, vibrate } from '../ui.js';
import { UNITS, ALL_LESSONS } from '../data/lessons.js';
import { getState, completeLesson, streak } from '../progress.js';
import { chordTile, stringsBlock, patternPlayer, tabPlayer, anatomyBlock } from '../components.js';
import { fingerLegend, chordSVG } from '../diagram.js';
import { CHORD_BY_ID } from '../data/chords.js';
import { chime } from '../audio.js';

export default function learn(root, { go }) {
  const s = getState();
  const doneCount = Object.keys(s.lessons).length;
  const next = ALL_LESSONS.find(l => !s.lessons[l.id]);
  const hour = new Date().getHours();
  const greet = hour < 12 ? '¡Buenos días!' : hour < 19 ? '¡Buenas tardes!' : '¡Buenas noches!';
  const st = streak();

  root.appendChild(h(`<section class="hello">
    ${MASCOT}
    <div style="flex:1">
      <h2>${greet}</h2>
      <p class="muted small" style="margin:4px 0 10px">${
        doneCount === 0 ? 'Empieza por conocer tu ukelele. Son lecciones de 3 a 6 minutos.' :
        next ? `Llevas ${doneCount} de ${ALL_LESSONS.length} lecciones.${st ? ` Racha de ${st} día${st > 1 ? 's' : ''}.` : ''}` :
        '¡Completaste toda la ruta! Sigue con canciones y juegos.'}</p>
      ${next ? `<button class="btn sun small" id="continue">${doneCount ? 'Continuar' : 'Empezar'}: ${next.title}</button>` :
        '<button class="btn sun small" id="songs">Ir a canciones</button>'}
    </div></section>`));

  root.querySelector('#continue')?.addEventListener('click', () => openLesson(next, go));
  root.querySelector('#songs')?.addEventListener('click', () => go('practice:songs'));

  let index = 0;
  UNITS.forEach((u, ui) => {
    const sec = h(`<section class="unit">
      <div class="unit-title"><h3>${u.title}</h3><span>Unidad ${ui + 1} · ${u.lessons.filter(l => s.lessons[l.id]).length}/${u.lessons.length}</span></div>
      <div class="path"></div></section>`);
    const path = sec.querySelector('.path');
    u.lessons.forEach(l => {
      index++;
      const done = !!s.lessons[l.id];
      const isNext = next && next.id === l.id;
      const b = h(`<button class="stone c-${u.color} ${done ? 'done' : ''} ${isNext ? 'next' : ''}">
        <span class="disc">${done ? '✓' : index}</span>
        <span class="meta"><b>${l.title}</b><span>${l.mins} min${done ? ' · completada' : isNext ? ' · siguiente' : ''}</span></span></button>`);
      b.addEventListener('click', () => openLesson(l, go));
      path.appendChild(b);
    });
    root.appendChild(sec);
  });
}

function openLesson(lesson, go) {
  const players = [];
  const { body, close } = openSheet(lesson.title, { onClose: () => { players.forEach(p => p.stop()); refresh(); } });
  let refreshed = false;
  function refresh() { if (!refreshed) { refreshed = true; go('learn'); } }

  const wrap = h('<div class="lesson-body"></div>');
  let quizzes = 0, solved = 0;
  const s = getState();

  lesson.blocks.forEach(b => {
    switch (b.t) {
      case 'p': wrap.appendChild(h(`<p>${b.html}</p>`)); break;
      case 'tip': wrap.appendChild(h(`<div class="tip">${b.html}</div>`)); break;
      case 'legend': wrap.appendChild(h(`<div class="panel">${fingerLegend()}</div>`)); break;
      case 'anatomy': wrap.appendChild(anatomyBlock()); break;
      case 'strings': wrap.appendChild(stringsBlock()); break;
      case 'chord': {
        const c = CHORD_BY_ID[b.id];
        const box = h(`<div class="inline-chords"></div>`);
        box.appendChild(chordTile(b.id));
        box.appendChild(h(`<div class="tip" style="align-self:center">${c.tip}</div>`));
        wrap.appendChild(box);
        break;
      }
      case 'chords': {
        const box = h('<div class="inline-chords"></div>');
        b.ids.forEach(id => box.appendChild(chordTile(id)));
        wrap.appendChild(box);
        wrap.appendChild(h(`<div class="small muted">${b.ids.map(id => `<b>${CHORD_BY_ID[id].name}:</b> ${CHORD_BY_ID[id].tip}`).join('<br>')}</div>`));
        break;
      }
      case 'pattern': {
        const p = patternPlayer({ patternId: b.id, chords: b.chords, bpm: b.bpm });
        players.push(p);
        wrap.appendChild(p.el);
        break;
      }
      case 'tab': {
        const t = tabPlayer(b.id);
        players.push(t);
        wrap.appendChild(t.el);
        break;
      }
      case 'go': {
        const btn = h(`<button class="btn ghost big">${b.label}</button>`);
        btn.addEventListener('click', () => { players.forEach(p => p.stop()); refreshed = true; go(b.to); });
        wrap.appendChild(btn);
        break;
      }
      case 'quiz': {
        quizzes++;
        const q = h(`<div class="quiz"><div class="q">${b.q}</div>${b.options.map((o, i) => `<button class="opt" data-i="${i}">${o}</button>`).join('')}<div class="why hidden">${b.why}</div></div>`);
        let ok = false;
        q.addEventListener('click', e => {
          const o = e.target.closest('.opt');
          if (!o || ok) return;
          if (+o.dataset.i === b.a) {
            ok = true;
            o.classList.add('right');
            q.querySelector('.why').classList.remove('hidden');
            chime(true); vibrate(20);
            solved++;
            updateFinish();
          } else {
            o.classList.remove('wrong'); void o.offsetWidth; o.classList.add('wrong');
            chime(false); vibrate([20, 40, 20]);
          }
        });
        wrap.appendChild(q);
        break;
      }
    }
  });

  const already = !!s.lessons[lesson.id];
  const finish = h(`<button class="btn big sun" style="margin-top:8px">${already ? 'Lección repasada ✓' : 'Completar lección · +20 XP'}</button>`);
  const hint = h('<p class="small muted" style="text-align:center;margin-top:8px"></p>');
  function updateFinish() {
    const ready = solved >= quizzes;
    finish.disabled = !ready && !already;
    hint.textContent = ready || already ? '' : 'Responde la pregunta para completar la lección.';
  }
  updateFinish();
  finish.addEventListener('click', () => {
    if (!already) completeLesson(lesson.id, 20);
    close();
  });
  wrap.appendChild(finish);
  wrap.appendChild(hint);

  // botón a la siguiente lección
  const idx = ALL_LESSONS.findIndex(l => l.id === lesson.id);
  const nxt = ALL_LESSONS[idx + 1];
  if (nxt) {
    const nb = h(`<button class="btn ghost big" style="margin-top:10px">Siguiente: ${nxt.title}</button>`);
    nb.addEventListener('click', () => {
      if (!getState().lessons[lesson.id] && solved >= quizzes) completeLesson(lesson.id, 20);
      refreshed = true;
      close(true);
      openLesson(nxt, go);
    });
    wrap.appendChild(nb);
  }
  body.appendChild(wrap);
}
