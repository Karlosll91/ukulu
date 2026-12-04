// Progreso del alumno: XP, niveles, racha diaria, logros y ajustes. Se guarda en el teléfono.
const KEY = 'ukulu.v1';

const DEFAULT = {
  xp: 0,
  lessons: {},          // id -> true
  chordsPlayed: {},     // id -> veces escuchado/practicado
  days: [],             // fechas 'YYYY-MM-DD' con práctica
  minutes: 0,
  best: {},             // récords de juegos
  achievements: {},     // id -> fecha
  tunedCount: 0,
  settings: { tuning: 'standard', lefty: false, sound: true, solfege: false },
};

let state = load();
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw);
      return { ...structuredClone(DEFAULT), ...s, settings: { ...DEFAULT.settings, ...(s.settings || {}) } };
    }
  } catch (e) {}
  return structuredClone(DEFAULT);
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  listeners.forEach(fn => fn(state));
}

export const getState = () => state;
export const onChange = fn => { listeners.add(fn); return () => listeners.delete(fn); };

export function setSetting(k, v) { state.settings[k] = v; save(); }

export function resetAll() {
  const settings = state.settings;
  state = structuredClone(DEFAULT);
  state.settings = settings;
  save();
}

export const LEVELS = [
  { xp: 0, name: 'Semillita de coco' },
  { xp: 60, name: 'Aprendiz de playa' },
  { xp: 160, name: 'Rasgueador curioso' },
  { xp: 320, name: 'Amigo de las cuerdas' },
  { xp: 550, name: 'Músico de fogata' },
  { xp: 850, name: 'Estrella del luau' },
  { xp: 1250, name: 'Maestro de la isla' },
  { xp: 1800, name: 'Leyenda del ukelele' },
];

export function levelInfo(xp = state.xp) {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].xp) i++;
  const cur = LEVELS[i], next = LEVELS[i + 1];
  const pct = next ? (xp - cur.xp) / (next.xp - cur.xp) : 1;
  return { index: i + 1, name: cur.name, next, pct };
}

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function streak() {
  const set = new Set(state.days);
  let n = 0;
  const d = new Date();
  if (!set.has(today())) d.setDate(d.getDate() - 1); // la racha sigue viva si hoy aún no practicas
  for (;;) {
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (!set.has(k)) break;
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export function markPractice() {
  const t = today();
  if (!state.days.includes(t)) {
    state.days.push(t);
    state.days = state.days.slice(-400);
    save();
    checkAchievements();
  }
}

let toastFn = () => {};
export function setToast(fn) { toastFn = fn; }

export function addXP(n, reason = '') {
  const before = levelInfo().index;
  state.xp += n;
  markPractice();
  save();
  const after = levelInfo();
  if (after.index > before) toastFn(`¡Subiste a nivel ${after.index}: ${after.name}!`, 'level');
  else if (reason) toastFn(`+${n} XP · ${reason}`, 'xp');
  checkAchievements();
}

export function completeLesson(id, xp = 20) {
  if (state.lessons[id]) return false;
  state.lessons[id] = true;
  save();
  addXP(xp, 'lección completada');
  return true;
}

export function notePlayedChord(id) {
  state.chordsPlayed[id] = (state.chordsPlayed[id] || 0) + 1;
  save();
  checkAchievements();
}

export function noteTuned() {
  state.tunedCount++;
  save();
  checkAchievements();
}

export function setBest(game, value, higherIsBetter = true) {
  const prev = state.best[game];
  const better = prev === undefined || (higherIsBetter ? value > prev : value < prev);
  if (better) { state.best[game] = value; save(); checkAchievements(); }
  return better;
}

export function addMinutes(m) { state.minutes += m; save(); checkAchievements(); }

export const ACHIEVEMENTS = [
  { id: 'tuned', icon: '🎯', name: 'Oído fino', desc: 'Afina una cuerda con el afinador', test: s => s.tunedCount >= 1 },
  { id: 'tuned4', icon: '🎼', name: 'Todo en su sitio', desc: 'Afina 4 cuerdas', test: s => s.tunedCount >= 4 },
  { id: 'lesson1', icon: '🌱', name: 'Primer paso', desc: 'Completa tu primera lección', test: s => Object.keys(s.lessons).length >= 1 },
  { id: 'lesson5', icon: '🌴', name: 'Echando raíces', desc: 'Completa 5 lecciones', test: s => Object.keys(s.lessons).length >= 5 },
  { id: 'lessonAll', icon: '🏝️', name: 'Graduado de la isla', desc: 'Completa todas las lecciones', test: (s, total) => Object.keys(s.lessons).length >= total },
  { id: 'chords6', icon: '✋', name: 'Seis formas', desc: 'Practica 6 acordes distintos', test: s => Object.keys(s.chordsPlayed).length >= 6 },
  { id: 'chords15', icon: '🖐️', name: 'Coleccionista', desc: 'Practica 15 acordes distintos', test: s => Object.keys(s.chordsPlayed).length >= 15 },
  { id: 'quiz10', icon: '🧠', name: 'Memoria de coco', desc: 'Racha de 10 en ¿Qué acorde es?', test: s => (s.best.quiz || 0) >= 10 },
  { id: 'ear8', icon: '👂', name: 'Oído de oro', desc: '8 aciertos en Oído musical', test: s => (s.best.ear || 0) >= 8 },
  { id: 'changes30', icon: '⚡', name: 'Manos rápidas', desc: '30 cambios en un minuto', test: s => (s.best.minute || 0) >= 30 },
  { id: 'listen5', icon: '🎤', name: 'Te escuché', desc: 'Toca 5 acordes que el micrófono reconozca', test: s => (s.best.listen || 0) >= 5 },
  { id: 'song', icon: '🎶', name: 'Primera canción', desc: 'Toca una canción completa', test: s => (s.best.songs || 0) >= 1 },
  { id: 'streak3', icon: '🔥', name: 'En racha', desc: 'Practica 3 días seguidos', test: () => streak() >= 3 },
  { id: 'streak7', icon: '🌋', name: 'Volcán', desc: 'Practica 7 días seguidos', test: () => streak() >= 7 },
  { id: 'xp500', icon: '⭐', name: 'Quinientos', desc: 'Llega a 500 XP', test: s => s.xp >= 500 },
];

let totalLessons = 99;
export function setTotalLessons(n) { totalLessons = n; }

export function checkAchievements() {
  let changed = false;
  for (const a of ACHIEVEMENTS) {
    if (!state.achievements[a.id] && a.test(state, totalLessons)) {
      state.achievements[a.id] = today();
      changed = true;
      toastFn(`${a.icon} Logro: ${a.name}`, 'badge');
    }
  }
  if (changed) save();
}
