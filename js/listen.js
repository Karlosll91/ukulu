// Escucha por el micrófono y avisa cuando reconoce un acorde objetivo.
import { openMic, closeMic, chroma, matchChords, detectPitch } from './mic.js';
import { CHORD_BY_ID, chordPitchClasses } from './data/chords.js';

const sameNotes = (a, b) => {
  const A = chordPitchClasses(CHORD_BY_ID[a]).sort().join(), B = chordPitchClasses(CHORD_BY_ID[b]).sort().join();
  return A === B;
};

export async function startListening({ getTarget, onLevel, onHeard, onMatch }) {
  const an = await openMic();
  let stopped = false;
  let good = 0;
  let cooldown = 0;
  const timer = setInterval(() => {
    if (stopped) return;
    const { rms } = detectPitch(an, 200, 1000) || {};
    const lvl = Math.min(1, (rms || 0) * 12);
    onLevel && onLevel(lvl);
    if (cooldown > 0) { cooldown--; return; }
    if (!rms || rms < 0.012) { good = Math.max(0, good - 1); onHeard && onHeard(null); return; }
    const { ch } = chroma(an);
    const ranked = matchChords(ch);
    const target = getTarget();
    const top = ranked[0];
    const tScore = ranked.find(r => r.id === target)?.score || 0;
    onHeard && onHeard(top);
    const isTop = top.id === target || sameNotes(top.id, target) || tScore >= top.score - 0.02;
    if (isTop && tScore > 0.72) good++;
    else good = Math.max(0, good - 1);
    if (good >= 4) {
      good = 0;
      cooldown = 12; // ~0.7 s para que el acorde anterior se apague
      onMatch && onMatch(target);
    }
  }, 60);
  return () => { stopped = true; clearInterval(timer); closeMic(); };
}
