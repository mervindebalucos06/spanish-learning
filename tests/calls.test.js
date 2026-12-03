import { group, test, eq, ok } from './harness.js';
import { numberToWords, digitsToWords, phoneToWords, dateToWords, moneyToWords, digitsInTextToWords } from '../js/lib/spanish-numbers.js';
import { analyzePoliteness } from '../js/lib/politeness.js';
import { pickVoice, rankVoice } from '../js/ui/speech.js';
import { STAGES, ALL_PHRASES } from '../data/callcenter-phrases.js';

group('spanish numbers', () => {
  const REF = {
    0: 'cero', 1: 'uno', 15: 'quince', 16: 'dieciséis', 21: 'veintiuno', 22: 'veintidós', 29: 'veintinueve',
    30: 'treinta', 31: 'treinta y uno', 45: 'cuarenta y cinco', 99: 'noventa y nueve',
    100: 'cien', 101: 'ciento uno', 115: 'ciento quince', 200: 'doscientos', 345: 'trescientos cuarenta y cinco',
    500: 'quinientos', 555: 'quinientos cincuenta y cinco', 700: 'setecientos', 999: 'novecientos noventa y nueve',
    1000: 'mil', 1001: 'mil uno', 1520: 'mil quinientos veinte', 2000: 'dos mil', 2025: 'dos mil veinticinco',
    21000: 'veintiún mil', 31500: 'treinta y un mil quinientos', 100000: 'cien mil', 101000: 'ciento un mil',
    999999: 'novecientos noventa y nueve mil novecientos noventa y nueve',
    1000000: 'un millón', 2500000: 'dos millones quinientos mil', 21000000: 'veintiún millones',
  };
  for (const [n, words] of Object.entries(REF)) test(`${n}`, () => eq(numberToWords(Number(n)), words));
  test('short form before nouns', () => {
    eq(numberToWords(1, { short: true }), 'un');
    eq(numberToWords(21, { short: true }), 'veintiún');
    eq(numberToWords(41, { short: true }), 'cuarenta y un');
  });
  test('rejects unsupported', () => {
    let threw = false;
    try { numberToWords(-1); } catch { threw = true; }
    ok(threw);
  });
  test('digits', () => eq(digitsToWords('0142'), 'cero, uno, cuatro, dos'));
  test('phone, digit style', () => eq(phoneToWords('5550142876'), 'cinco, cinco, cinco… cero, uno, cuatro… dos, ocho, siete, seis'));
  test('phone, pair style', () => {
    eq(phoneToWords('(555) 014-2876', 'pairs'), 'cinco, cinco, cinco… cero, uno, cuatro… veintiocho, setenta y seis');
    eq(phoneToWords('3105550507', 'pairs'), 'tres, uno, cero… cinco, cinco, cinco… cero cinco, cero siete');
  });
  test('dates', () => {
    eq(dateToWords(15, 3, 2025), 'quince de marzo de dos mil veinticinco');
    eq(dateToWords(1, 1, 1990), 'primero de enero de mil novecientos noventa');
  });
  test('money', () => {
    eq(moneyToWords(12550), 'ciento veinticinco dólares con cincuenta centavos');
    eq(moneyToWords(100), 'un dólar');
    eq(moneyToWords(2101), 'veintiún dólares con un centavo');
    eq(moneyToWords(8500), 'ochenta y cinco dólares');
    eq(moneyToWords(100000), 'mil dólares');
  });
  test('digits inside recognised text', () => eq(digitsInTextToWords('espere 30 segundos'), 'espere treinta segundos'));
});

group('politeness', () => {
  test('formal usted reply', () => {
    const r = analyzePoliteness('Con gusto le ayudo. ¿Me podría dar su número de cuenta, por favor?');
    eq(r.level, 'formal');
    eq(r.informal, []);
  });
  test('tú forms are flagged', () => {
    eq(analyzePoliteness('¿Me puedes dar tu número de cuenta?').informal.sort(), ['puedes', 'tu']);
    eq(analyzePoliteness('Claro, te ayudo ahorita.').informal, ['te']);
    eq(analyzePoliteness('Voy a ayudarte con eso.').informal, ['ayudarte']);
    eq(analyzePoliteness('¿Ya pagaste la factura?').informal, ['pagaste']);
  });
  test('tú imperatives at the start of a clause', () => {
    eq(analyzePoliteness('Reinicia el módem, por favor.').informal, ['reinicia']);
    eq(analyzePoliteness('Espera un momento.').informal, ['espera']);
    eq(analyzePoliteness('Disculpa la demora.').informal, ['disculpa']);
  });
  test('no false positives for nouns and 3rd person', () => {
    eq(analyzePoliteness('Gracias por su espera.').informal, []);
    eq(analyzePoliteness('Le ofrezco una disculpa.').informal, []);
    eq(analyzePoliteness('El sistema revisa estas luces y le gustaría saber más.').informal, []);
  });
  test('neutral without markers', () => eq(analyzePoliteness('El módem está apagado.').level, 'neutral'));
});

group('voices', () => {
  const v = (lang, name = '') => ({ lang, name });
  test('prefers Latin American over Spain', () => {
    eq(pickVoice([v('es-ES'), v('en-US'), v('es-MX')]).lang, 'es-MX');
    eq(pickVoice([v('es-ES'), v('es-US')]).lang, 'es-US');
    eq(pickVoice([v('es-ES'), v('es-AR')]).lang, 'es-AR');
  });
  test('falls back to Spain, then nothing', () => {
    eq(pickVoice([v('en-US'), v('es-ES')]).lang, 'es-ES');
    eq(pickVoice([v('en-US'), v('fr-FR')]), null);
  });
  test('underscore locales (Android)', () => eq(pickVoice([v('es_MX')]).lang, 'es_MX'));
  test('natural voices win within a locale', () => eq(pickVoice([v('es-MX', 'Sabina'), v('es-MX', 'Dalia Online (Natural)')]).name, 'Dalia Online (Natural)'));
  test('non-Spanish is ranked -1', () => eq(rankVoice(v('en-GB')), -1));
});

group('phrase bank', () => {
  test('8 stages covering the call', () => eq(STAGES.map(s => s.id), ['greeting', 'verify', 'details', 'hold', 'troubleshoot', 'calming', 'billing', 'closing']));
  test('70+ phrases, all complete and unique', () => {
    ok(ALL_PHRASES.length >= 70, `${ALL_PHRASES.length}`);
    ok(ALL_PHRASES.every(p => p.es.trim() && p.en.trim()));
    eq(new Set(ALL_PHRASES.map(p => p.es)).size, ALL_PHRASES.length);
  });
  test('every phrase uses formal register (no tú forms)', () => {
    const bad = ALL_PHRASES.map(p => [p.es, analyzePoliteness(p.es).informal]).filter(([, i]) => i.length);
    eq(bad, []);
  });
  test('no Spain-only vocabulary', () => {
    const SPAIN = /\b(ordenador|vosotros|vale|móvil|coger|ahora mismo os)\b/i;
    eq(ALL_PHRASES.filter(p => SPAIN.test(p.es)).map(p => p.es), []);
  });
});
