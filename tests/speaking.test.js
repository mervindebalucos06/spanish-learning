import { group, test, eq, ok } from './harness.js';
import { words, compareSpeech, bestOf, PASS } from '../js/lib/speaking.js';
import { ALL_PHRASES } from '../data/callcenter-phrases.js';

group('speaking', () => {
  test('words: accents, punctuation, digits', () => {
    eq(words('¿En qué le puedo ayudar?'), ['en', 'que', 'le', 'puedo', 'ayudar']);
    eq(words('Son 25 dólares'), ['son', 'veinticinco', 'dolares']);
  });
  test('perfect match', () => {
    const r = compareSpeech('¿En qué le puedo ayudar?', 'en que le puedo ayudar');
    eq([r.score, r.missed], [100, []]);
  });
  test('recognizer digits match spelled numbers', () => {
    eq(compareSpeech('Su número de reporte es el cuatro, cinco, ocho.', 'su número de reporte es el 4 5 8').score, 100);
  });
  test('missed words are reported with original spelling', () => {
    const r = compareSpeech('Con gusto le ayudo con eso.', 'con gusto ayudo con eso');
    eq(r.missed, ['le']);
    eq(r.score, 83);
    ok(r.score < PASS);
    eq(r.tokens.map(t => t.ok), [true, true, false, true, true, true]);
  });
  test('punctuation-only tokens never count as missed', () => {
    eq(compareSpeech('Muy bien — gracias.', 'muy bien gracias').missed, []);
  });
  test('extra words reduce the score', () => {
    const r = compareSpeech('Un momento, por favor.', 'un momento por favor señora por favor gracias');
    ok(r.score < 100 && r.missed.length === 0);
  });
  test('nothing heard', () => eq(compareSpeech('Hola', '').score, 0));
  test('best alternative wins', () => {
    const r = bestOf('Gracias por su paciencia.', ['gracias por su presencia', 'gracias por su paciencia']);
    eq([r.score, r.heard], [100, 'gracias por su paciencia']);
  });
  test('every phrase in the bank matches itself', () => {
    for (const p of ALL_PHRASES) eq([p.es, compareSpeech(p.es, p.es).score], [p.es, 100]);
  });
});
