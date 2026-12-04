import { h, openSheet, vibrate } from '../ui.js';
import { CHORDS, CHORD_BY_ID, LEVEL_NAMES, chordMidis, NOTE_NAMES, NOTE_SOLFEGE, chordPitchClasses, FINGER_NAMES, STRING_SOLFEGE } from '../data/chords.js';
import { chordSVG, fingerLegend } from '../diagram.js';
import { strum, playMidi, chime } from '../audio.js';
import { getState, notePlayedChord, addXP } from '../progress.js';
import { startListening } from '../listen.js';
import { micSupported } from '../mic.js';

export default function chords(root) {
  let level = 0;
  root.appendChild(h(`<div class="view-head"><h2>Acordes</h2><p>Toca un acorde para verlo en grande, escucharlo y comprobar si lo estás tocando bien.</p></div>`));
  const seg = h(`<div class="seg" role="group" aria-label="Filtrar por nivel">
    <button aria-pressed="true" data-l="0">Todos</button>${[1, 2, 3, 4].map(l => `<button aria-pressed="false" data-l="${l}">Nivel ${l}</button>`).join('')}</div>`);
  root.appendChild(seg);
  root.appendChild(h(`<div class="panel" style="margin-top:12px;padding:12px 14px">${fingerLegend()}</div>`));
  const list = h('<div></div>');
  root.appendChild(list);

  function render() {
    const s = getState();
    list.innerHTML = '';
    [1, 2, 3, 4].filter(l => !level || l === level).forEach(l => {
      list.appendChild(h(`<h3 style="margin:18px 0 10px">${LEVEL_NAMES[l]}</h3>`));
      const grid = h('<div class="chord-cards"></div>');
      CHORDS.filter(c => c.level === l).forEach(c => {
        const card = h(`<button class="chord-card ${s.chordsPlayed[c.id] ? 'played' : ''}" aria-label="${c.full}">
          ${chordSVG(c, { lefty: s.settings.lefty, solfege: s.settings.solfege })}
          <div class="nm">${c.name}</div><div class="fl">${c.full}</div></button>`);
        card.addEventListener('click', () => openChord(c.id, render));
        grid.appendChild(card);
      });
      list.appendChild(grid);
    });
  }
  seg.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    level = +b.dataset.l;
    seg.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    render();
  });
  render();
}

export function openChord(id, onClosed) {
  const c = CHORD_BY_ID[id];
  const s = getState().settings;
  let stopListen = null;
  const { body } = openSheet(c.full, { onClose: () => { stopListen && stopListen(); onClosed && onClosed(); } });
  const names = s.solfege ? NOTE_SOLFEGE : NOTE_NAMES;
  const notes = chordPitchClasses(c).map(pc => names[pc]).join(' · ');
  const fingerList = c.frets.map((f, i) => f > 0 ? `<li>${FINGER_NAMES[c.fingers[i]]} en el traste ${f} de ${STRING_SOLFEGE[i]}</li>` : '').join('');
  const el = h(`<div class="chord-detail">
    <div class="panel">
      <div class="nm">${c.name}</div>
      <div class="big">${chordSVG(c, { lefty: s.lefty, solfege: s.solfege })}</div>
      <div class="small muted">Notas: ${notes}</div>
      <div class="row center" style="margin-top:12px">
        <button class="btn" data-a="down">⬇ Rasguear</button>
        <button class="btn ghost" data-a="arp">Cuerda por cuerda</button>
      </div>
    </div>
    <div class="tip" style="text-align:left">${c.tip}</div>
    <div class="panel" style="text-align:left">
      <b>Cómo ponerlo</b>
      <ul style="margin:8px 0 0;padding-left:20px">${fingerList || '<li>¡Todas las cuerdas al aire!</li>'}</ul>
    </div>
    <div class="panel listen-panel">
      <b>¿Lo estoy tocando bien?</b>
      <p class="small muted" style="margin:4px 0 10px">Activa el micrófono, pon el acorde y rasguea. Si suena limpio, Ukulu lo reconoce.</p>
      <div class="listen-meter"><i></i></div>
      <div class="heard small"></div>
      <button class="btn sun big" data-a="listen" style="margin-top:10px">🎤 Escuchar mi acorde</button>
    </div>
  </div>`);
  body.appendChild(el);
  notePlayedChord(id);

  el.querySelector('[data-a=down]').addEventListener('click', () => { strum(c, 'D'); vibrate(15); });
  el.querySelector('[data-a=arp]').addEventListener('click', () => {
    chordMidis(c).forEach((m, i) => setTimeout(() => playMidi(m, 0, 0.55), i * 380));
  });

  const listenBtn = el.querySelector('[data-a=listen]');
  const meter = el.querySelector('.listen-meter i');
  const heard = el.querySelector('.heard');
  if (!micSupported()) { listenBtn.disabled = true; heard.textContent = 'Este navegador no permite usar el micrófono.'; }
  let matched = false;
  listenBtn.addEventListener('click', async () => {
    if (stopListen) { stopListen(); stopListen = null; listenBtn.textContent = '🎤 Escuchar mi acorde'; meter.style.width = '0'; return; }
    try {
      stopListen = await startListening({
        getTarget: () => id,
        onLevel: l => { meter.style.width = `${Math.round(l * 100)}%`; },
        onHeard: top => { if (!matched) heard.textContent = top ? `Se parece a: ${CHORD_BY_ID[top.id].name}` : 'Rasguea el acorde…'; },
        onMatch: () => {
          heard.innerHTML = `<b style="color:var(--leaf)">¡Sonó ${c.name}! Muy bien 🌺</b>`;
          chime(true); vibrate(40);
          if (!matched) addXP(5, `${c.name} reconocido`);
          matched = true;
          setTimeout(() => { matched = false; }, 2500);
        },
      });
      listenBtn.textContent = '■ Dejar de escuchar';
    } catch (e) {
      heard.textContent = 'No pude usar el micrófono. Revisa el permiso en Chrome.';
    }
  });
}
