import { group, test, eq, ok } from './harness.js';
import * as T from '../js/lib/translation-practice.js';
import { COURSE_SENTENCES } from '../data/course-sentences.js';
import { emptyProgress, recordLesson } from '../js/lib/course.js';

const isNode = typeof process !== 'undefined' && !!process.versions?.node;
const all = T.toSentences(COURSE_SENTENCES);
const seeded = (seed = 1) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

group('translation practice', () => {
  test('sentences file matches the lessons (run `npm run prepare-site` if not)', async () => {
    if (!isNode) return;
    const { collectCourseSentences } = await import('../tools/build-course-sentences.js');
    eq(COURSE_SENTENCES, await collectCourseSentences());
  });
  test('every written level has plenty of sentences', () => {
    eq(T.sentenceLevels(all), ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']); // C2: the units written so far
    for (const l of ['A1', 'A2', 'B1', 'B2', 'C1']) ok(T.sentencesFor(all, emptyProgress(), l).length >= 200, l);
  });
  test('"learned" means only finished lessons', () => {
    let p = emptyProgress();
    eq(T.sentencesFor(all, p, 'learned').length, 0);
    p = recordLesson(p, 'a1-u01-l1', 4, '2026-01-01');
    p = recordLesson(p, 'a1-u01-l2', 2, '2026-01-01'); // not passed
    const got = T.sentencesFor(all, p, 'learned');
    ok(got.length > 0 && got.every(s => s.lesson === 'a1-u01-l1'));
  });
  test('the default scope is finished lessons once there are enough, else the current level', () => {
    let p = emptyProgress();
    eq(T.defaultScope(all, p), 'A1');
    p = { ...p, unlocked: ['A1', 'A2'] };
    eq(T.defaultScope(all, p), 'A2');
    for (const id of ['a1-u01-l1', 'a1-u01-l2', 'a1-u01-l3']) p = recordLesson(p, id, 5, '2026-01-01');
    eq(T.defaultScope(all, p), 'learned');
  });
  test('a set has no repeats, spreads over lessons and avoids recent ones', () => {
    const pool = T.sentencesFor(all, emptyProgress(), 'A1');
    const set = T.pickSet(pool, 10, { rand: seeded(3) });
    eq(set.length, 10);
    eq(new Set(set.map(s => s.es)).size, 10);
    eq(new Set(set.map(s => s.lesson)).size, 10);
    const again = T.pickSet(pool, 10, { skip: set.map(s => s.es), rand: seeded(3) });
    ok(again.every(s => !set.includes(s)));
    eq(T.pickSet(pool.slice(0, 4), 10).length, 4);
  });
  test('Spanish: exact, accents and punctuation', () => {
    eq(T.checkTranslation('juego al futbol con mis amigos', 'Juego al fútbol con mis amigos.', 'es').result, T.ACCENTS);
    eq(T.checkTranslation('¡Juego al fútbol con mis amigos!', 'Juego al fútbol con mis amigos.', 'es').result, T.EXACT);
  });
  test('English: contractions match their full form', () => {
    eq(T.checkTranslation('I am sure you will pass', "I'm sure you'll pass.", 'en').result, T.EXACT);
    eq(T.checkTranslation("He doesn't know", 'He does not know.', 'en').result, T.EXACT);
  });
  test('notes in brackets are optional and "he / she" accepts either', () => {
    eq(T.checkTranslation('Good morning, how are you?', 'Good morning, how are you? (formal)', 'en').result, T.EXACT);
    eq(T.checkTranslation('She was a very patient person', 'He / She was a very patient person.', 'en').result, T.EXACT);
    eq(T.checkTranslation('He was a very patient person', 'He / She was a very patient person.', 'en').result, T.EXACT);
  });
  test('one word off is close and marks the missing word', () => {
    const r = T.checkTranslation('I play soccer with my friends', 'I play football with my friends.', 'en');
    eq(r.result, T.CLOSE);
    eq(r.missing, [false, false, true, false, false, false]);
  });
  test('something different is wrong; empty is wrong', () => {
    eq(T.checkTranslation('the cat is black', 'I play football with my friends.', 'en').result, T.WRONG);
    eq(T.checkTranslation('', 'Hola.', 'es').result, T.WRONG);
  });
  test('tiles hold every word plus distractors, and only exact order counts', () => {
    const model = 'Juego al fútbol con mis amigos.';
    const tiles = T.tileSet(model, ['Tengo un perro.', 'Vivo en Madrid.', 'Me gusta el café.'], 'es', seeded(5));
    for (const w of ['juego', 'al', 'fútbol', 'con', 'mis', 'amigos']) ok(tiles.includes(w), w);
    eq(tiles.length, 6 + T.DISTRACTORS);
    eq(T.checkTiles(['juego', 'al', 'fútbol', 'con', 'mis', 'amigos'], model, 'es').result, T.EXACT);
    eq(T.checkTiles(['juego', 'al', 'fútbol', 'con', 'amigos', 'mis'], model, 'es').result, T.WRONG);
  });
  test('English tiles keep "I" capitalised', () => eq(T.tilesFor("I'm sure you'll pass.")[0], "I'm"));
  test('every sentence can be answered right in both directions with its own tiles', () => {
    for (const s of all) {
      ok(T.isRight(T.checkTiles(T.tilesFor(s.es), s.es, 'es').result), s.es);
      ok(T.isRight(T.checkTiles(T.tilesFor(s.en), s.en, 'en').result), s.en);
    }
  });
});
