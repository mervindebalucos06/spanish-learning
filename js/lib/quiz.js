// Builds a short theme quiz mixing multiple choice (Spanish -> English) and
// typed answers (English -> Spanish).

function shuffled(arr, rand) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// "to fire, to dismiss, to say goodbye to" -> "to fire, to dismiss" (shorter option labels)
export function shortGloss(en) {
  return en.split(',').slice(0, 2).map(s => s.trim()).join(', ');
}

export function makeQuiz(words, { length = 10, rand = Math.random } = {}) {
  const picked = shuffled(words, rand).slice(0, Math.min(length, words.length));
  const half = Math.ceil(picked.length / 2);
  const kinds = shuffled(picked.map((_, i) => (i < half ? 'choice' : 'type')), rand);

  return picked.map(([es, en], i) => {
    if (kinds[i] === 'type') return { kind: 'type', prompt: en, answer: es };
    const distractors = shuffled(words.filter(w => w[0] !== es), rand).slice(0, 3).map(w => shortGloss(w[1]));
    const correct = shortGloss(en);
    return { kind: 'choice', prompt: es, answer: correct, options: shuffled([correct, ...distractors], rand) };
  });
}
