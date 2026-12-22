// Split a sentence around the verb form (any case, whole words only) so the form can be shown in bold.
export function markForm(sentence, form) {
  if (!/^[\p{L} ]+$/u.test(form)) return null; // forms are letters and spaces only
  const m = new RegExp(`(?<!\\p{L})${form}(?!\\p{L})`, 'iu').exec(sentence);
  if (!m) return null;
  return [sentence.slice(0, m.index), m[0], sentence.slice(m.index + m[0].length)];
}
