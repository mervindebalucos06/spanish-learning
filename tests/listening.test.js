import { group, test, eq, ok } from './harness.js';
import { CATEGORIES, makeItem, checkItem, parseDate, parseAmount, formatMoney } from '../js/lib/listening.js';

// Deterministic random source
function seeded(seed = 1) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

group('listening items', () => {
  test('every category generates valid items that accept their own answer', () => {
    const rand = seeded(7);
    for (const c of CATEGORIES) {
      for (let k = 0; k < 200; k++) {
        const it = makeItem(c.id, rand);
        ok(it.spoken && it.answer, `${c.id} empty`);
        ok(!/\d/.test(it.spoken), `${c.id}: spoken text must be words only: ${it.spoken}`);
        eq([c.id, it.answer, checkItem(it, it.answer)], [c.id, it.answer, 'correct']);
      }
    }
  });
  test('phone accepts any format', () => {
    const it = { category: 'phone', value: '3055550142' };
    for (const v of ['(305) 555-0142', '305-555-0142', '305 555 0142', '3055550142', '+1 305 555 0142'.replace('+1 ', '')]) eq(checkItem(it, v), 'correct', v);
    eq(checkItem(it, '305 555 0143'), 'wrong');
  });
  test('names: accents optional (almost)', () => {
    const it = { category: 'name', value: 'Óscar Núñez' };
    eq(checkItem(it, 'óscar núñez'), 'correct');
    eq(checkItem(it, 'Oscar Nunez'), 'almost');
    eq(checkItem(it, 'Oscar Nuñes'), 'wrong');
  });
  test('addresses: número, #, abbreviations', () => {
    const it = { category: 'address', value: { street: 'Avenida Juárez', n: 1520 } };
    for (const v of ['Avenida Juárez 1520', 'Av. Juárez #1520', 'avenida juárez número 1520', 'Ave Juárez No. 1520']) eq(checkItem(it, v), 'correct', v);
    eq(checkItem(it, 'Avenida Juarez 1520'), 'almost');
    eq(checkItem(it, 'Avenida Juárez 1510'), 'wrong');
  });
  test('dates in many formats', () => {
    eq(parseDate('15/03/1985'), { d: 15, m: 3, y: 1985 });
    eq(parseDate('15-3-1985'), { d: 15, m: 3, y: 1985 });
    eq(parseDate('1985-03-15'), { d: 15, m: 3, y: 1985 });
    eq(parseDate('15 de marzo de 1985'), { d: 15, m: 3, y: 1985 });
    eq(parseDate('15 marzo 1985'), { d: 15, m: 3, y: 1985 });
    eq(parseDate('primero de enero de 1990'), { d: 1, m: 1, y: 1990 });
    eq(parseDate('3 de setiembre de 2026'), { d: 3, m: 9, y: 2026 });
    eq(parseDate('3 de sep 2026'), { d: 3, m: 9, y: 2026 });
    eq(parseDate('hello'), null);
  });
  test('amounts in many formats', () => {
    eq(parseAmount('$125.50'), 12550);
    eq(parseAmount('125.5'), 12550);
    eq(parseAmount('1,234.50'), 123450);
    eq(parseAmount('1.234,50'), 123450);
    eq(parseAmount('125,50'), 12550);
    eq(parseAmount('85'), 8500);
    eq(parseAmount('85 dólares'), 8500);
    eq(parseAmount('USD 85.00'), 8500);
    eq(parseAmount('abc'), null);
  });
  test('formatMoney', () => {
    eq(formatMoney(123450), '$1,234.50');
    eq(formatMoney(500), '$5.00');
  });
});
