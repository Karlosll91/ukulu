// Diagramas de acordes en SVG. Cada dedo tiene su color en toda la app.
import { STRING_NAMES, STRING_SOLFEGE } from './data/chords.js';

const W = 120, TOP = 30, FRET_H = 24, FRETS = 5, ML = 22, MR = 22;
const SX = (W - ML - MR) / 3;

function sx(i, lefty) { return ML + (lefty ? 3 - i : i) * SX; }

export function chordSVG(chord, { lefty = false, solfege = false, interactive = false, dots = null, highlight = -1, cls = '' } = {}) {
  const H = TOP + FRET_H * FRETS + 26;
  const names = solfege ? STRING_SOLFEGE : STRING_NAMES;
  let s = `<svg class="chord-svg ${cls}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${chord ? `Diagrama del acorde ${chord.full}` : 'Diapasón vacío'}">`;
  // diapasón
  s += `<rect x="${ML - 8}" y="${TOP}" width="${W - ML - MR + 16}" height="${FRET_H * FRETS}" rx="4" class="cd-board"/>`;
  // trastes
  for (let f = 1; f <= FRETS; f++) {
    const y = TOP + f * FRET_H;
    s += `<line x1="${ML - 8}" x2="${W - MR + 8}" y1="${y}" y2="${y}" class="cd-fret"/>`;
  }
  // marcadores de traste (5º)
  s += `<circle cx="${W / 2}" cy="${TOP + 4.5 * FRET_H}" r="3" class="cd-inlay"/>`;
  // cejuela
  s += `<rect x="${ML - 9}" y="${TOP - 5}" width="${W - ML - MR + 18}" height="6" rx="2" class="cd-nut"/>`;
  // cuerdas
  for (let i = 0; i < 4; i++) {
    const x = sx(i, lefty);
    s += `<line x1="${x}" x2="${x}" y1="${TOP}" y2="${TOP + FRET_H * FRETS}" class="cd-string ${highlight === i ? 'hl' : ''}" style="stroke-width:${1.4 + (lefty ? 0 : 0)}"/>`;
    s += `<text x="${x}" y="${H - 6}" class="cd-name">${names[i]}</text>`;
  }
  if (chord) {
    // al aire
    chord.frets.forEach((f, i) => {
      if (f === 0) s += `<circle cx="${sx(i, lefty)}" cy="${TOP - 15}" r="5" class="cd-open"/>`;
    });
    // cejilla
    if (chord.barre) {
      const { fret, from, to } = chord.barre;
      const xa = Math.min(sx(from, lefty), sx(to, lefty)), xb = Math.max(sx(from, lefty), sx(to, lefty));
      const y = TOP + (fret - 0.5) * FRET_H;
      s += `<rect x="${xa - 9}" y="${y - 9}" width="${xb - xa + 18}" height="18" rx="9" class="finger f1 barre"/>`;
    }
    chord.frets.forEach((f, i) => {
      if (f <= 0) return;
      const fg = chord.fingers[i] || 1;
      const y = TOP + (f - 0.5) * FRET_H;
      s += `<g class="dot"><circle cx="${sx(i, lefty)}" cy="${y}" r="9" class="finger f${fg}"/>` +
        `<text x="${sx(i, lefty)}" y="${y + 4}" class="cd-fnum">${fg}</text></g>`;
    });
  }
  if (dots) {
    dots.forEach((f, i) => {
      if (f > 0) {
        const y = TOP + (f - 0.5) * FRET_H;
        s += `<circle cx="${sx(i, lefty)}" cy="${y}" r="9" class="finger user"/>`;
      }
    });
  }
  if (interactive) {
    for (let i = 0; i < 4; i++) for (let f = 1; f <= FRETS; f++) {
      s += `<rect data-s="${i}" data-f="${f}" x="${sx(i, lefty) - SX / 2}" y="${TOP + (f - 1) * FRET_H}" width="${SX}" height="${FRET_H}" class="cd-hit"/>`;
    }
  }
  return s + '</svg>';
}

// Leyenda de colores de dedos
export function fingerLegend() {
  return `<div class="finger-legend" aria-label="Colores de los dedos">
    <span><i class="fdot f1">1</i>índice</span><span><i class="fdot f2">2</i>medio</span>
    <span><i class="fdot f3">3</i>anular</span><span><i class="fdot f4">4</i>meñique</span></div>`;
}

// Mini mano/flecha para rasgueos
export function strumGlyph(sym) {
  if (sym === 'D') return '<svg viewBox="0 0 24 32" class="sg sg-d"><path d="M12 3v22M5 18l7 8 7-8"/></svg>';
  if (sym === 'U') return '<svg viewBox="0 0 24 32" class="sg sg-u"><path d="M12 29V7M5 14l7-8 7 8"/></svg>';
  if (sym === 'X') return '<svg viewBox="0 0 24 32" class="sg sg-x"><path d="M5 9l14 14M19 9L5 23"/></svg>';
  return '<svg viewBox="0 0 24 32" class="sg sg-r"><circle cx="12" cy="16" r="2.2"/></svg>';
}
