// The file name of a verb's example sentences in data/verb-examples/: accents and ñ dropped (oír → oir, añadir → anadir).
// Two verbs that differ only by an accent or ñ would share a name, so the later one gets its own: soñar keeps sonar,
// and sonar (to sound, to ring) becomes sonar-sound.
const CLASHES = { sonar: 'sonar-sound' };
export const verbFileSlug = inf => CLASHES[inf] || inf.normalize('NFD').replace(/[̀-ͯ]/g, '');
