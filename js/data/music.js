// Patrones de rasgueo. Cada casilla es una corchea.
// D = abajo, U = arriba, X = chuck (golpe apagado), '-' = silencio (la mano sigue moviéndose)
export const PATTERNS = [
  { id: 'down4', name: 'Todo abajo', beats: 4, slots: ['D', '-', 'D', '-', 'D', '-', 'D', '-'], level: 1,
    desc: 'Un rasgueo hacia abajo en cada tiempo. Cuenta en voz alta: 1, 2, 3, 4.' },
  { id: 'du', name: 'Abajo-arriba', beats: 4, slots: ['D', 'U', 'D', 'U', 'D', 'U', 'D', 'U'], level: 1,
    desc: 'Abajo en los números y arriba en las "y": 1 y 2 y 3 y 4 y.' },
  { id: 'island', name: 'Rasgueo de la isla', beats: 4, slots: ['D', '-', 'D', 'U', '-', 'U', 'D', 'U'], level: 2,
    desc: 'El clásico del ukelele. Abajo, abajo-arriba, (pausa) arriba, abajo-arriba.' },
  { id: 'pop', name: 'Pop', beats: 4, slots: ['D', '-', 'D', 'U', 'D', '-', 'D', 'U'], level: 2,
    desc: 'Sirve para casi cualquier canción pop. Repite dos veces "abajo, abajo-arriba".' },
  { id: 'waltz', name: 'Vals', beats: 3, slots: ['D', '-', 'D', 'U', 'D', 'U'], level: 2,
    desc: 'En 3/4: cuenta 1, 2, 3. Perfecto para Cumpleaños feliz.' },
  { id: 'reggae', name: 'Reggae', beats: 4, slots: ['-', 'U', '-', 'U', '-', 'U', '-', 'U'], level: 3,
    desc: 'Solo en los contratiempos, hacia arriba y cortito. Relájate.' },
  { id: 'chuck', name: 'Con chuck', beats: 4, slots: ['D', '-', 'X', 'U', 'D', '-', 'X', 'U'], level: 3,
    desc: 'La X es un golpe apagado: rasguea con la palma de la mano tocando las cuerdas.' },
];

// Canciones tradicionales o de dominio público, como progresiones de acordes.
// bars: lista de compases; cada compás es una lista de { c: acorde, b: tiempos }
const B = (c, b) => ({ c, b });
const bar4 = (...cs) => cs.map(c => [B(c, 4)]);
const bar3 = (...cs) => cs.map(c => [B(c, 3)]);

export const SONGS = [
  { id: 'fourchords', title: 'Progresión de 4 acordes', origin: 'La base de cientos de canciones pop',
    bpm: 80, beats: 4, pattern: 'pop', level: 1, chords: ['C', 'G', 'Am', 'F'],
    bars: [...bar4('C', 'G', 'Am', 'F'), ...bar4('C', 'G', 'Am', 'F')] },
  { id: 'estrellita', title: 'Estrellita', origin: 'Canción de cuna tradicional (s. XVIII)',
    bpm: 72, beats: 4, pattern: 'down4', level: 1, chords: ['C', 'F', 'G'],
    bars: [
      [B('C', 4)], [B('F', 2), B('C', 2)], [B('F', 2), B('C', 2)], [B('G', 2), B('C', 2)],
      [B('C', 2), B('F', 2)], [B('C', 2), B('G', 2)], [B('C', 2), B('F', 2)], [B('C', 2), B('G', 2)],
      [B('C', 4)], [B('F', 2), B('C', 2)], [B('F', 2), B('C', 2)], [B('G', 2), B('C', 2)],
    ] },
  { id: 'bamba', title: 'La Bamba', origin: 'Son jarocho tradicional de Veracruz',
    bpm: 100, beats: 4, pattern: 'du', level: 1, chords: ['C', 'F', 'G7'],
    bars: Array.from({ length: 8 }, (_, i) => i % 2 === 0 ? [B('C', 2), B('F', 2)] : [B('G7', 4)]) },
  { id: 'cumple', title: 'Cumpleaños feliz', origin: 'Melodía tradicional (1893)',
    bpm: 100, beats: 3, pattern: 'waltz', level: 2, chords: ['C', 'G7', 'C7', 'F'],
    bars: [...bar3('C', 'G7', 'G7', 'C', 'C7', 'F'), [B('C', 2), B('G7', 1)], [B('C', 3)]] },
  { id: 'santos', title: 'Cuando los santos', origin: 'Espiritual tradicional estadounidense',
    bpm: 110, beats: 4, pattern: 'island', level: 2, chords: ['C', 'G7', 'C7', 'F'],
    bars: bar4('C', 'C', 'C', 'C', 'C', 'C', 'G7', 'G7', 'C', 'C7', 'F', 'F', 'C', 'G7', 'C', 'C') },
  { id: 'susana', title: 'Oh! Susana', origin: 'Stephen Foster, 1848',
    bpm: 110, beats: 4, pattern: 'island', level: 2, chords: ['C', 'G7', 'F'],
    bars: bar4('C', 'C', 'C', 'G7', 'C', 'C', 'G7', 'C', 'F', 'F', 'C', 'G7', 'C', 'C', 'G7', 'C') },
  { id: 'gracia', title: 'Sublime gracia', origin: 'John Newton, 1779',
    bpm: 84, beats: 3, pattern: 'waltz', level: 2, chords: ['C', 'C7', 'F', 'G7'],
    bars: bar3('C', 'C7', 'F', 'C', 'C', 'C', 'G7', 'G7', 'C', 'C7', 'F', 'C', 'C', 'G7', 'C', 'C') },
  { id: 'blues', title: 'Blues de 12 compases en La', origin: 'La forma del blues',
    bpm: 90, beats: 4, pattern: 'chuck', level: 3, chords: ['A7', 'D7', 'E7'],
    bars: bar4('A7', 'A7', 'A7', 'A7', 'D7', 'D7', 'A7', 'A7', 'E7', 'D7', 'A7', 'E7') },
  { id: 'menor', title: 'Paseo en menor', origin: 'Progresión clásica i–iv–v',
    bpm: 90, beats: 4, pattern: 'island', level: 3, chords: ['Am', 'Dm', 'Em', 'E7'],
    bars: bar4('Am', 'Dm', 'Am', 'E7', 'Am', 'Dm', 'Em', 'Am') },
];

// Melodías en tablatura. s = cuerda (0 G, 1 C, 2 E, 3 A), f = traste, d = duración en tiempos
const n = (s, f, d = 1) => ({ s, f, d });
export const MELODIES = {
  estrellita: {
    title: 'Estrellita (melodía)', bpm: 90,
    notes: [
      n(1, 0), n(1, 0), n(0, 0), n(0, 0), n(3, 0), n(3, 0), n(0, 0, 2),
      n(2, 1), n(2, 1), n(2, 0), n(2, 0), n(1, 2), n(1, 2), n(1, 0, 2),
    ],
  },
  escala: {
    title: 'Escala de Do mayor', bpm: 80,
    notes: [n(1, 0), n(1, 2), n(2, 0), n(2, 1), n(2, 3), n(3, 0), n(3, 2), n(3, 3, 2)],
  },
};
