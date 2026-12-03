import { group, test, eq, ok } from './harness.js';
import { spellOut, spellEmail, parseSpelling, compareSpelled, makeSpellItem, ALPHABET } from '../js/lib/spelling.js';

function seeded(seed = 1) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

group('spelling', () => {
  test('27 letters including ñ', () => eq(ALPHABET.length, 27));
  test('spell a name with accents and ñ', () => eq(spellOut('Núñez'), 'ene, u con acento, eñe, e, zeta'));
  test('spell b, v, w, y, i distinctly', () => eq(spellOut('bvwyi'), 'be larga, ve corta, doble ve, i griega, i latina'));
  test('spell an email', () => eq(spellEmail('luis_ortega7@gmail.com'),
    'ele, u, i latina, ese, guion bajo, o, erre, te, e, ge, a, siete, arroba, gmail punto com'));
  test('parse letter names with variants', () => {
    eq(parseSpelling('be grande, a, ere, ere, ye').text, 'barry');
    eq(parseSpelling('uve, i, doble u').text, 'viw');
    eq(parseSpelling('Ve chica - e - ene - ese').text, 'vens');
  });
  test('ñ is kept apart from n, accents on letter names optional', () => {
    eq(parseSpelling('eñe, ene').text, 'ñn');
    eq(parseSpelling('guión bajo, mayúscula').text, '_');
  });
  test('accent and case modifiers', () => {
    eq(parseSpelling('ere, a, u con acento, ele').text, 'raúl');
    eq(parseSpelling('ge, u con diéresis, e').text, 'güe');
    eq(parseSpelling('jota mayúscula, o, ese, e con tilde').text, 'José');
  });
  test('"be de burro" style clarifications', () => {
    eq(parseSpelling('be de burro, a, ese de sol, de').text, 'basd');
    eq(parseSpelling('de, dos').text, 'd2');
  });
  test('email words, digits and fillers', () => {
    eq(parseSpelling('a, ene, a, punto, pe, erre, ce, todo junto, arroba hotmail punto com').text, 'ana.prc@hotmail.com');
    eq(parseSpelling('equis, 9, 9, arroba gmail punto com').text, 'x99@gmail.com');
  });
  test('unknown words reported', () => {
    const r = parseSpelling('jota, o, banana, ese');
    eq([r.text, r.unknown], ['jos', ['banana']]);
    eq(parseSpelling('j o s e').unknown, ['j', 's']);
  });
  test('compare', () => {
    eq(compareSpelled('nuñez', 'Núñez'), 'almost');
    eq(compareSpelled('NÚÑEZ', 'Núñez'), 'correct');
    eq(compareSpelled('nunez', 'Núñez'), 'almost');
    eq(compareSpelled('nuñes', 'Núñez'), 'wrong');
  });
  test('round trip for generated names and emails', () => {
    const rand = seeded(3);
    for (let k = 0; k < 300; k++) {
      const it = makeSpellItem(k % 2 ? 'email' : 'name', rand);
      ok(!/\d/.test(it.spoken), `spoken has digits: ${it.spoken}`);
      const r = parseSpelling(it.spoken);
      eq([it.target, r.text.toLowerCase(), r.unknown], [it.target, it.target.toLowerCase(), []]);
      eq(compareSpelled(r.text, it.target), 'correct');
    }
  });
});
