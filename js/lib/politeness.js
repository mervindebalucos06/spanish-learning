// Rule-based register check for agent replies: flags informal "tú" forms and
// counts politeness markers. It is a heuristic, not a grammar checker.

import { stripAccents } from './answer-check.js';

// Unambiguous tú-forms (accents stripped before matching).
// ("estás" is left out: unaccented it equals "estas" = these; "le gustaría" is formal.)
const INFORMAL_WORDS = new Set([
  'tu', 'tus', 'te', 'ti', 'contigo', 'tuyo', 'tuya',
  'puedes', 'quieres', 'tienes', 'necesitas', 'sabes', 'eres', 'haces', 'vas', 'deseas', 'prefieres',
  'podrias', 'quisieras', 'deberias',
  'das', 'ves', 'dime', 'oye', 'ayudame', 'dame', 'haz', 'pon', 'cuentame', 'calmate', 'cuidate', 'tranquilizate',
  'cuelgues', 'esperes', 'preocupes', 'olvides', 'llames', 'tengas', 'digas', 'puedas', 'quieras',
  'escribiste', 'mandaste', 'enviaste', 'pediste',
  'llamaste', 'pagaste', 'hiciste', 'recibiste', 'cambiaste', 'intentaste', 'compraste', 'dijiste', 'pudiste',
  // help-desk calls
  'reiniciaste', 'pusiste', 'abriste', 'usas', 'cambias', 'apagues', 'borres', 'fijate', 'dejame', 'dale', 'avisanos', 'quitalo', 'abrelo',
]);
// Informal imperatives that clash with the usted form only when used as commands
// at the start of a clause ("Revisa…" vs usted "Revise…"). Same spelling as the
// 3rd-person "él revisa", so only flagged at the start of a sentence.
const IMPERATIVE_START = new Set(['reinicia', 'desconecta', 'conecta', 'abre', 'revisa', 'confirma', 'escribe', 'toca', 'intenta', 'verifica', 'espera', 'disculpa', 'perdona', 'mira',
  'presiona', 'cancela', 'olvida', 'cierra', 'quita', 'borra', 'apaga', 'prende', 'guarda', 'archiva', 'reporta', 'selecciona', 'desactiva', 'vuelve']);

// Enclitic "-te" on common agent verbs: ayudarte, llamarte, comunicarte…
const ENCLITIC_TE = /^(ayud|llam|contact|comunic|transfer|ofrec|envi|explic|pregunt|atend|molest|dec|d|confirm|recomend|ped|pon|verific|agradec)(ar|er|ir)te$/;

const POLITE = [
  'por favor', 'con gusto', 'con mucho gusto', 'disculpe', 'perdone', 'le agradezco', 'gracias', 'permitame',
  'me permite', 'lamento', 'lo siento', 'le ofrezco', 'senor', 'senora', 'usted', 'podria', 'seria tan amable',
  'le pido', 'con todo gusto', 'que tenga', 'le comprendo', 'entiendo', 'me podria', 'le puedo', 'le ayudo',
  // usted-register pronouns addressed to the caller count as formal once no tú forms are present
  'le', 'su', 'sus',
];

function words(text) {
  return stripAccents(String(text).toLowerCase()).match(/[a-zñ]+/g) || [];
}

export function analyzePoliteness(text) {
  const plain = stripAccents(String(text).toLowerCase());
  const informal = new Set();

  // Sentence/clause starts, to catch tú imperatives like "Reinicia el módem".
  for (const clause of plain.split(/[.!?¿¡,;:]+/)) {
    const first = (clause.match(/[a-zñ]+/) || [])[0];
    if (first && IMPERATIVE_START.has(first)) informal.add(first);
  }
  for (const w of words(text)) {
    if (IMPERATIVE_START.has(w)) continue; // handled above (ambiguous mid-sentence)
    if (INFORMAL_WORDS.has(w) || ENCLITIC_TE.test(w)) informal.add(w);
  }
  const polite = POLITE.filter(p => new RegExp(`\\b${p}\\b`).test(plain));
  const level = informal.size ? 'informal' : polite.length ? 'formal' : 'neutral';
  return { level, informal: [...informal], polite };
}
