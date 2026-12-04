// Biblioteca de acordes para afinación estándar G C E A (Sol Do Mi La).
// frets: traste por cuerda [G, C, E, A] (0 = al aire)
// fingers: dedo por cuerda (0 = ninguno, 1 índice, 2 medio, 3 anular, 4 meñique)
// barre: { fret, from, to } índices de cuerda cubiertos por una cejilla

export const CHORDS = [
  // Nivel 1: los primeros
  { id: 'C', name: 'C', full: 'Do mayor', type: 'mayor', level: 1, frets: [0, 0, 0, 3], fingers: [0, 0, 0, 3],
    tip: 'Un solo dedo: el anular en el tercer traste de la cuerda La. ¡El acorde más feliz del ukelele!' },
  { id: 'Am', name: 'Am', full: 'La menor', type: 'menor', level: 1, frets: [2, 0, 0, 0], fingers: [2, 0, 0, 0],
    tip: 'Dedo medio en el segundo traste de la cuerda Sol. Suena más triste que Do: así suenan los acordes menores.' },
  { id: 'F', name: 'F', full: 'Fa mayor', type: 'mayor', level: 1, frets: [2, 0, 1, 0], fingers: [2, 0, 1, 0],
    tip: 'Es La menor más el índice en el primer traste de Mi. Pasa de Am a F agregando un solo dedo.' },
  { id: 'C7', name: 'C7', full: 'Do séptima', type: 'séptima', level: 1, frets: [0, 0, 0, 1], fingers: [0, 0, 0, 1],
    tip: 'Índice en el primer traste de La. Crea tensión que pide volver a Fa.' },
  { id: 'Am7', name: 'Am7', full: 'La menor séptima', type: 'menor7', level: 1, frets: [0, 0, 0, 0], fingers: [0, 0, 0, 0],
    tip: '¡Sin dedos! Las cuatro cuerdas al aire forman Am7.' },
  { id: 'G', name: 'G', full: 'Sol mayor', type: 'mayor', level: 1, frets: [0, 2, 3, 2], fingers: [0, 1, 3, 2],
    tip: 'Forma un triangulito: índice en Do (2), medio en La (2) y anular en Mi (3).' },
  // Nivel 2
  { id: 'G7', name: 'G7', full: 'Sol séptima', type: 'séptima', level: 2, frets: [0, 2, 1, 2], fingers: [0, 2, 1, 3],
    tip: 'Un triángulo al revés. Es el acorde que "empuja" de vuelta a Do.' },
  { id: 'Dm', name: 'Dm', full: 'Re menor', type: 'menor', level: 2, frets: [2, 2, 1, 0], fingers: [2, 3, 1, 0],
    tip: 'Medio y anular juntos en el traste 2, índice en el 1 de Mi.' },
  { id: 'Em', name: 'Em', full: 'Mi menor', type: 'menor', level: 2, frets: [0, 4, 3, 2], fingers: [0, 3, 2, 1],
    tip: 'Una escalerita diagonal: 2, 3 y 4 con índice, medio y anular.' },
  { id: 'D', name: 'D', full: 'Re mayor', type: 'mayor', level: 2, frets: [2, 2, 2, 0], fingers: [1, 2, 3, 0],
    tip: 'Tres dedos en fila en el segundo traste. Si no caben, inclina un poco la muñeca.' },
  { id: 'A', name: 'A', full: 'La mayor', type: 'mayor', level: 2, frets: [2, 1, 0, 0], fingers: [2, 1, 0, 0],
    tip: 'Medio en Sol (2) e índice en Do (1). Brillante y alegre.' },
  { id: 'A7', name: 'A7', full: 'La séptima', type: 'séptima', level: 2, frets: [0, 1, 0, 0], fingers: [0, 1, 0, 0],
    tip: 'Un dedo: índice en el primer traste de Do.' },
  { id: 'Em7', name: 'Em7', full: 'Mi menor séptima', type: 'menor7', level: 2, frets: [0, 2, 0, 2], fingers: [0, 1, 0, 2],
    tip: 'Dos dedos en el traste 2, en las cuerdas Do y La.' },
  // Nivel 3
  { id: 'E7', name: 'E7', full: 'Mi séptima', type: 'séptima', level: 3, frets: [1, 2, 0, 2], fingers: [1, 2, 0, 3],
    tip: 'Ideal para el blues en La. Índice en Sol (1), medio en Do (2), anular en La (2).' },
  { id: 'D7', name: 'D7', full: 'Re séptima', type: 'séptima', level: 3, frets: [2, 0, 2, 0], fingers: [1, 0, 2, 0],
    tip: 'Versión fácil: dos dedos en el traste 2 de Sol y Mi.' },
  { id: 'Gm', name: 'Gm', full: 'Sol menor', type: 'menor', level: 3, frets: [0, 2, 3, 1], fingers: [0, 2, 3, 1],
    tip: 'Como Sol mayor, pero el índice baja al primer traste de La.' },
  { id: 'Cmaj7', name: 'Cmaj7', full: 'Do mayor séptima', type: 'maj7', level: 3, frets: [0, 0, 0, 2], fingers: [0, 0, 0, 2],
    tip: 'Suena soñador. Un dedo en el traste 2 de La.' },
  { id: 'Dm7', name: 'Dm7', full: 'Re menor séptima', type: 'menor7', level: 3, frets: [2, 2, 1, 3], fingers: [2, 3, 1, 4],
    tip: 'Usa los cuatro dedos. Tómalo con calma.' },
  { id: 'F7', name: 'F7', full: 'Fa séptima', type: 'séptima', level: 3, frets: [2, 3, 1, 3], fingers: [2, 3, 1, 4],
    tip: 'Otro de cuatro dedos, muy usado en canciones tradicionales.' },
  // Nivel 4: cejillas
  { id: 'Bb', name: 'B♭', full: 'Si bemol mayor', type: 'mayor', level: 4, frets: [3, 2, 1, 1], fingers: [3, 2, 1, 1],
    barre: { fret: 1, from: 2, to: 3 }, tip: 'Tu primera mini-cejilla: el índice aplasta Mi y La en el traste 1.' },
  { id: 'Bm', name: 'Bm', full: 'Si menor', type: 'menor', level: 4, frets: [4, 2, 2, 2], fingers: [3, 1, 1, 1],
    barre: { fret: 2, from: 1, to: 3 }, tip: 'Cejilla con el índice en el traste 2 y anular en el 4 de Sol.' },
  { id: 'B7', name: 'B7', full: 'Si séptima', type: 'séptima', level: 4, frets: [2, 3, 2, 2], fingers: [1, 2, 1, 1],
    barre: { fret: 2, from: 0, to: 3 }, tip: 'Cejilla completa en el traste 2 y el medio en el 3 de Do.' },
  { id: 'E', name: 'E', full: 'Mi mayor', type: 'mayor', level: 4, frets: [4, 4, 4, 2], fingers: [2, 3, 4, 1],
    tip: 'El famoso difícil. Muchos lo tocan como 1402 (E7) mientras practican.' },
];

export const CHORD_BY_ID = Object.fromEntries(CHORDS.map(c => [c.id, c]));

export const LEVEL_NAMES = {
  1: 'Nivel 1: primeros pasos',
  2: 'Nivel 2: ampliando',
  3: 'Nivel 3: sabor y color',
  4: 'Nivel 4: cejillas',
};

// MIDI de cuerdas al aire (G4 reentrante estándar)
export const OPEN_MIDI = [67, 60, 64, 69];
export const STRING_NAMES = ['G', 'C', 'E', 'A'];
export const STRING_SOLFEGE = ['Sol', 'Do', 'Mi', 'La'];

export const NOTE_NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'B♭', 'B'];
export const NOTE_SOLFEGE = ['Do', 'Do♯', 'Re', 'Mi♭', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'Si♭', 'Si'];

export function chordMidis(chord) {
  return chord.frets.map((f, i) => OPEN_MIDI[i] + f);
}

export function chordPitchClasses(chord) {
  return [...new Set(chordMidis(chord).map(m => m % 12))];
}

// Colores por dedo: se usan en todos los diagramas de la app
export const FINGER_NAMES = ['', 'índice', 'medio', 'anular', 'meñique'];
