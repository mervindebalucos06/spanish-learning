// DELE exam structure, one entry per level. EDIT THIS FILE when the official figures change.
//
// Official source: the Instituto Cervantes exam site (examenes.cervantes.es). In December 2026 it
// redirected to a maintenance page (cervantes.org/es/examenes/dele) and the official guides were
// unreachable, so these figures were taken from Instituto Cervantes centre pages (Berlin, Munich,
// Vienna, Ljubljana, Athens, Bucharest), the official C1 model (2025) and official guides as quoted
// in search results. Values marked `verify: true` disagreed between sources or could not be
// confirmed: check them against the official exam guide for the level.
//
// Test fields:
//   id        stable id used in saved scores (don't rename once you have data)
//   skill     reading | listening | writing | speaking | reading-use | listening-use |
//             integrated-writing | integrated-speaking | use-reading-listening
//   minutes   time for the test; prep = preparation minutes before speaking
//   tasks     number of tasks; items = scored questions (auto-scored tests only)
//   points    maximum points for the test
// Groups: the pass rule. Each group lists its tests, its maximum and the minimum to pass it.
// The exam is passed when every group reaches its minimum.

export const DELE_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const DELE_CONFIG = {
  A1: {
    name: 'Acceso',
    description: 'Basic everyday phrases and immediate needs.',
    tests: [
      { id: 'reading', skill: 'reading', name: 'Reading comprehension', es: 'Comprensión de lectura', minutes: 45, tasks: 4, items: 25, points: 25, verify: true },
      { id: 'listening', skill: 'listening', name: 'Listening comprehension', es: 'Comprensión auditiva', minutes: 20, tasks: 4, items: 25, points: 25, verify: true, note: 'Sources give 20 or 25 minutes.' },
      { id: 'writing', skill: 'writing', name: 'Written expression and interaction', es: 'Expresión e interacción escritas', minutes: 25, tasks: 2, points: 25 },
      { id: 'speaking', skill: 'speaking', name: 'Oral expression and interaction', es: 'Expresión e interacción orales', minutes: 15, prep: 15, tasks: 4, points: 25, verify: true, note: 'Older centre pages give 10 + 10 minutes and 3 tasks.' },
    ],
    groups: [
      { id: 'g1', name: 'Group 1', tests: ['reading', 'writing'], max: 50, min: 30 },
      { id: 'g2', name: 'Group 2', tests: ['listening', 'speaking'], max: 50, min: 30 },
    ],
  },

  A2: {
    name: 'Plataforma',
    description: 'Routine tasks, family, shopping, familiar topics.',
    tests: [
      { id: 'reading', skill: 'reading', name: 'Reading comprehension', es: 'Comprensión de lectura', minutes: 60, tasks: 4, items: 25, points: 25 },
      { id: 'listening', skill: 'listening', name: 'Listening comprehension', es: 'Comprensión auditiva', minutes: 40, tasks: 5, items: 30, points: 25, verify: true, note: 'Sources give 35 or 40 minutes.' },
      { id: 'writing', skill: 'writing', name: 'Written expression and interaction', es: 'Expresión e interacción escritas', minutes: 45, tasks: 2, points: 25, verify: true, note: 'Sources give 45 or 50 minutes and 2 or 3 tasks.' },
      { id: 'speaking', skill: 'speaking', name: 'Oral expression and interaction', es: 'Expresión e interacción orales', minutes: 12, prep: 12, tasks: 4, points: 25, verify: true, note: 'Older centre pages list 3 tasks.' },
    ],
    groups: [
      { id: 'g1', name: 'Group 1', tests: ['reading', 'writing'], max: 50, min: 30 },
      { id: 'g2', name: 'Group 2', tests: ['listening', 'speaking'], max: 50, min: 30 },
    ],
  },

  B1: {
    name: 'Umbral',
    description: 'Clear standard texts, travel, work/study basics, opinions and plans.',
    tests: [
      { id: 'reading', skill: 'reading', name: 'Reading comprehension', es: 'Comprensión de lectura', minutes: 70, tasks: 5, items: 30, points: 25 },
      { id: 'listening', skill: 'listening', name: 'Listening comprehension', es: 'Comprensión auditiva', minutes: 40, tasks: 5, items: 30, points: 25 },
      { id: 'writing', skill: 'writing', name: 'Written expression and interaction', es: 'Expresión e interacción escritas', minutes: 60, tasks: 2, points: 25 },
      { id: 'speaking', skill: 'speaking', name: 'Oral expression and interaction', es: 'Expresión e interacción orales', minutes: 15, prep: 15, tasks: 4, points: 25 },
    ],
    groups: [
      { id: 'g1', name: 'Group 1', tests: ['reading', 'writing'], max: 50, min: 30 },
      { id: 'g2', name: 'Group 2', tests: ['listening', 'speaking'], max: 50, min: 30 },
    ],
  },

  B2: {
    name: 'Avanzado',
    description: 'Arguing viewpoints, abstract topics, some spontaneity.',
    tests: [
      { id: 'reading', skill: 'reading', name: 'Reading comprehension', es: 'Comprensión de lectura', minutes: 70, tasks: 4, items: 36, points: 25 },
      { id: 'listening', skill: 'listening', name: 'Listening comprehension', es: 'Comprensión auditiva', minutes: 40, tasks: 5, items: 30, points: 25 },
      { id: 'writing', skill: 'writing', name: 'Written expression and interaction', es: 'Expresión e interacción escritas', minutes: 80, tasks: 2, points: 25 },
      { id: 'speaking', skill: 'speaking', name: 'Oral expression and interaction', es: 'Expresión e interacción orales', minutes: 20, prep: 20, tasks: 3, points: 25 },
    ],
    groups: [
      { id: 'g1', name: 'Group 1', tests: ['reading', 'writing'], max: 50, min: 30 },
      { id: 'g2', name: 'Group 2', tests: ['listening', 'speaking'], max: 50, min: 30 },
    ],
  },

  // C1 combines skills: tests 3 and 4 are "integrated skills" tests (model in use since April 2024).
  C1: {
    name: 'Dominio operativo eficaz',
    description: 'Long, demanding texts, implicit meaning, academic/professional use.',
    tests: [
      { id: 'reading-use', skill: 'reading-use', name: 'Reading comprehension and use of language', es: 'Comprensión de lectura y uso de la lengua', minutes: 90, tasks: 5, items: 40, points: 25 },
      { id: 'listening-use', skill: 'listening-use', name: 'Listening comprehension and use of language', es: 'Comprensión auditiva y uso de la lengua', minutes: 50, tasks: 4, items: 30, points: 25 },
      { id: 'integrated-writing', skill: 'integrated-writing', name: 'Integrated skills: listening and writing', es: 'Destrezas integradas: comprensión auditiva y expresión e interacción escritas', minutes: 80, tasks: 2, points: 25 },
      { id: 'integrated-speaking', skill: 'integrated-speaking', name: 'Integrated skills: reading and speaking', es: 'Destrezas integradas: comprensión de lectura y expresión e interacción orales', minutes: 20, prep: 20, tasks: 3, points: 25 },
    ],
    groups: [
      { id: 'g1', name: 'Group 1', tests: ['reading-use', 'integrated-writing'], max: 50, min: 30 },
      { id: 'g2', name: 'Group 2', tests: ['listening-use', 'integrated-speaking'], max: 50, min: 30 },
    ],
  },

  // C2 has three tests, each its own group.
  C2: {
    name: 'Maestría',
    description: 'Near-native command and precision in any context.',
    tests: [
      { id: 'use-reading-listening', skill: 'use-reading-listening', name: 'Use of language, reading and listening comprehension', es: 'Uso de la lengua, comprensión de lectura y auditiva', minutes: 105, tasks: 6, points: 33.33, verify: true, note: 'Sources give 105 or 90 minutes; item count not confirmed.' },
      { id: 'integrated-writing', skill: 'integrated-writing', name: 'Integrated skills: listening, reading and writing', es: 'Destrezas integradas: comprensión auditiva y de lectura y expresión e interacción escritas', minutes: 150, tasks: 3, points: 33.33 },
      { id: 'integrated-speaking', skill: 'integrated-speaking', name: 'Integrated skills: reading and speaking', es: 'Destrezas integradas: comprensión de lectura y expresión e interacción orales', minutes: 20, prep: 30, tasks: 3, points: 33.34 },
    ],
    groups: [
      { id: 'g1', name: 'Group 1', tests: ['use-reading-listening'], max: 33.33, min: 20 },
      { id: 'g2', name: 'Group 2', tests: ['integrated-writing'], max: 33.33, min: 20 },
      { id: 'g3', name: 'Group 3', tests: ['integrated-speaking'], max: 33.34, min: 20 },
    ],
  },
};

export const SOURCES = [
  ['Instituto Cervantes – DELE (exam site under maintenance, Dec 2026)', 'https://cervantes.org/es/examenes/dele'],
  ['Instituto Cervantes Berlin – formats', 'https://berlin.cervantes.es/es/diplomas_espanol_dele/formato_niveles_examen_dele.htm'],
  ['Instituto Cervantes Munich – formats', 'https://munich.cervantes.es/es/dele_espanol/informacion_general_espanol/formato_pruebas_espanol.htm'],
  ['Instituto Cervantes Ljubljana – DELE C1', 'https://liubliana.cervantes.es/es/diplomas_dele/dele_c1.htm'],
  ['Instituto Cervantes Athens – DELE FAQ', 'https://atenas.cervantes.es/es/examenes_espanol/diplomas_espanol/dele_preguntas_frecuentes.htm'],
];
