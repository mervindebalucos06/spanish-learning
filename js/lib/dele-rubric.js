// Self-check rubrics modelled on the DELE marking criteria (adecuación, coherencia, corrección,
// alcance; for speaking also fluidez and pronunciación). Bands 0–3 per criterion and task.

export const MAX_BAND = 3;

const TASK = {
  id: 'task', name: 'Task completion', es: 'Cumplimiento de la tarea',
  bands: [
    'Off topic, or most of the required points are missing.',
    'Some points covered; the text type or formality is not quite right.',
    'All points covered, one or two only briefly; suitable text type and formality.',
    'Every point covered fully, with the right text type, formality (tú/usted) and length.',
  ],
};
const COHERENCE = {
  id: 'coherence', name: 'Coherence', es: 'Coherencia y cohesión',
  bands: [
    'Disconnected sentences; hard to follow.',
    'Mostly simple links (y, pero, porque); some jumps in the ideas.',
    'Clear order with paragraphs and a range of connectors.',
    'Flows naturally; ideas linked smoothly and logically throughout.',
  ],
};
const ACCURACY = {
  id: 'accuracy', name: 'Accuracy', es: 'Corrección',
  bands: [
    'Frequent errors that block understanding.',
    'Many errors, but the message gets through.',
    'Some errors in harder structures; basic grammar is controlled.',
    'Few errors, none that cause misunderstanding.',
  ],
};
const RANGE = {
  id: 'range', name: 'Range', es: 'Alcance',
  bands: [
    'Very limited words and structures; much repetition.',
    'Enough for the topic, but basic and repetitive.',
    'Varied vocabulary and some complex sentences for the level.',
    'Rich, precise vocabulary and varied structures for the level.',
  ],
};
const FLUENCY = {
  id: 'fluency', name: 'Fluency', es: 'Fluidez',
  bands: [
    'Long pauses; many sentences left unfinished.',
    'Frequent pauses to search for words, but keeps going.',
    'Steady pace with some hesitation on harder points.',
    'Speaks at an even pace; pauses are natural.',
  ],
};
const PRONUNCIATION = {
  id: 'pronunciation', name: 'Pronunciation', es: 'Pronunciación',
  bands: [
    'Hard to understand without great effort.',
    'Understandable with effort; strong influence of another language.',
    'Clear; occasional sounds or stress are off.',
    'Clear and natural; intonation helps the meaning.',
  ],
};

export const WRITING_CRITERIA = [TASK, COHERENCE, ACCURACY, RANGE];
export const SPEAKING_CRITERIA = [TASK, COHERENCE, FLUENCY, PRONUNCIATION, ACCURACY, RANGE];

/** Words in a text: runs of letters/digits (apostrophes and hyphens inside a word count once). */
export function countWords(text) {
  return (String(text).match(/[\p{L}\p{N}]+(?:[-'’.][\p{L}\p{N}]+)*/gu) || []).length;
}

/** 'under' | 'ok' | 'over' */
export function wordStatus(n, min, max) {
  return n < min ? 'under' : n > max ? 'over' : 'ok';
}
