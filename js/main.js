import { $, $$, toast, openSheet, h, closeAllSheets } from './ui.js';
import * as P from './progress.js';
import { setMuted, getCtx } from './audio.js';
import { ALL_LESSONS } from './data/lessons.js';
import learn from './views/learn.js';
import tuner from './views/tuner.js';
import chords from './views/chords.js';
import practice from './views/practice.js';
import games from './views/games.js';

const VIEWS = { learn, tuner, chords, practice, games };
let cleanup = null;
let current = null;

P.setToast(toast);
P.setTotalLessons(ALL_LESSONS.length);

export function go(route) {
  let [name, arg] = route.split(':');
  if (name === 'song') name = 'practice'; // song:id abre la canción dentro de Practicar
  if (!VIEWS[name]) return;
  // cerrar hojas abiertas
  closeAllSheets();
  if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } }
  current = name;
  $$('.tabbar button').forEach(b => b.setAttribute('aria-current', b.dataset.route === name ? 'page' : 'false'));
  const root = $('#view');
  root.innerHTML = '';
  window.scrollTo(0, 0);
  cleanup = VIEWS[name](root, { go, arg }) || null;
  try { localStorage.setItem('ukulu.route', name); } catch (e) {}
}

function updateHeader() {
  const s = P.getState();
  const L = P.levelInfo();
  $('#lvlName').textContent = `Nv ${L.index} · ${L.name}`;
  $('#profileBtn').title = `${s.xp} XP`;
  $('#xpFill').style.width = `${Math.round(L.pct * 100)}%`;
  $('#streak').textContent = `🔥 ${P.streak()}`;
  setMuted(!s.settings.sound);
}
P.onChange(updateHeader);
updateHeader();

$$('.tabbar button').forEach(b => b.addEventListener('click', () => go(b.dataset.route)));

// Desbloquear audio en el primer toque (requisito de los navegadores)
window.addEventListener('pointerdown', () => getCtx(), { once: true });

// ---------- Ajustes ----------
$('#settingsBtn').addEventListener('click', () => {
  const s = P.getState().settings;
  const { body } = openSheet('Ajustes', { onClose: () => current && go(current) });
  body.appendChild(h(`<div>
    <div class="panel">
      <label class="setting"><span><b>Sonido</b><br><span class="muted small">Acordes, metrónomo y efectos</span></span>
        <span class="switch"><input type="checkbox" data-k="sound" ${s.sound ? 'checked' : ''}><span></span></span></label>
      <label class="setting"><span><b>Modo zurdo</b><br><span class="muted small">Voltea los diagramas de acordes</span></span>
        <span class="switch"><input type="checkbox" data-k="lefty" ${s.lefty ? 'checked' : ''}><span></span></span></label>
      <label class="setting"><span><b>Nombres Do-Re-Mi</b><br><span class="muted small">Muestra Sol Do Mi La en vez de G C E A</span></span>
        <span class="switch"><input type="checkbox" data-k="solfege" ${s.solfege ? 'checked' : ''}><span></span></span></label>
    </div>
    <div class="panel">
      <h3 style="margin-bottom:8px">Instalar en Android</h3>
      <p class="small muted">En Chrome, abre el menú ⋮ y toca <b>Instalar app</b> (o <b>Agregar a la pantalla principal</b>). Ukulu queda con su ícono y funciona sin internet.</p>
      <button class="btn small ${deferredPrompt ? '' : 'hidden'}" id="installBtn">Instalar ahora</button>
    </div>
    <div class="panel">
      <h3 style="margin-bottom:8px">Reiniciar progreso</h3>
      <p class="small muted">Borra tu XP, lecciones, racha y logros. Los ajustes se conservan.</p>
      <button class="btn ghost small" id="resetBtn">Borrar mi progreso</button>
    </div>
    <p class="small muted" style="text-align:center">Ukulu · hecha para aprender jugando</p>
  </div>`));
  body.querySelectorAll('input[data-k]').forEach(inp => inp.addEventListener('change', () => P.setSetting(inp.dataset.k, inp.checked)));
  body.querySelector('#resetBtn').addEventListener('click', e => {
    const b = e.currentTarget;
    if (b.dataset.armed) { P.resetAll(); b.textContent = 'Progreso borrado'; b.disabled = true; return; }
    b.dataset.armed = '1';
    b.textContent = 'Toca otra vez para confirmar';
  });
  const ib = body.querySelector('#installBtn');
  ib.addEventListener('click', async () => { if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt = null; ib.classList.add('hidden'); } });
});

// ---------- Perfil y logros ----------
$('#profileBtn').addEventListener('click', () => {
  const s = P.getState();
  const L = P.levelInfo();
  const { body } = openSheet('Tu progreso');
  const done = Object.keys(s.lessons).length;
  body.appendChild(h(`<div>
    <div class="panel" style="text-align:center">
      <div class="muted small">Nivel ${L.index}</div>
      <h2 style="color:var(--lagoon)">${L.name}</h2>
      <div class="xpbar" style="background:var(--mist);height:12px;margin:12px 0 6px"><i style="width:${Math.round(L.pct * 100)}%"></i></div>
      <div class="small muted">${s.xp} XP${L.next ? ` · faltan ${L.next.xp - s.xp} para «${L.next.name}»` : ' · ¡nivel máximo!'}</div>
    </div>
    <div class="stats">
      <div><b>${P.streak()}</b><span>días de racha</span></div>
      <div><b>${done}/${ALL_LESSONS.length}</b><span>lecciones</span></div>
      <div><b>${Object.keys(s.chordsPlayed).length}</b><span>acordes practicados</span></div>
    </div>
    <h3 style="margin:6px 0 10px">Logros</h3>
    <div class="badges">${P.ACHIEVEMENTS.map(a => `<div class="badge ${s.achievements[a.id] ? '' : 'locked'}">
      <div class="ic">${a.icon}</div><b>${a.name}</b><span>${a.desc}</span></div>`).join('')}</div>
  </div>`));
});

// ---------- Instalación PWA ----------
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; });

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

// Ruta inicial: atajos del manifest (?go=tuner) o la última sección visitada
const params = new URLSearchParams(location.search);
let start = params.get('go');
if (!start) { try { start = localStorage.getItem('ukulu.route'); } catch (e) {} }
go(VIEWS[start] ? start : 'learn');
