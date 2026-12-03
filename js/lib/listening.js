// Listening drill: random call-center data, how it is spoken, and lenient answer checks.

import { phoneToWords, digitsToWords, dateToWords, moneyToWords, numberToWords, MONTHS } from './spanish-numbers.js';
import { checkAnswer, normalize, stripAccents, CORRECT, ALMOST, WRONG } from './answer-check.js';

export const CATEGORIES = [
  { id: 'name', name: 'Names', hint: 'Type the full name.' },
  { id: 'phone', name: 'Phone numbers', hint: 'Type the 10-digit number (any format).' },
  { id: 'account', name: 'Account numbers', hint: 'Type the 8-digit account number.' },
  { id: 'address', name: 'Addresses', hint: 'Type the street and number, e.g. Avenida Juárez 1520.' },
  { id: 'date', name: 'Dates', hint: 'Type the date as day/month/year (15/03/1985) or in words.' },
  { id: 'amount', name: 'Amounts', hint: 'Type the amount, e.g. $125.50.' },
];

export const FIRST = ['María', 'José', 'Juan Carlos', 'Guadalupe', 'Alejandro', 'Ximena', 'Rodrigo', 'Valeria', 'Fernando', 'Sofía',
  'Héctor', 'Lucía', 'Andrés', 'Mariana', 'Jesús', 'Paola', 'Raúl', 'Gabriela', 'Óscar', 'Ana Lucía', 'Iván', 'Beatriz'];
export const LAST = ['Hernández', 'García', 'Martínez', 'López', 'González', 'Rodríguez', 'Pérez', 'Sánchez', 'Ramírez', 'Torres',
  'Flores', 'Rivera', 'Gómez', 'Díaz', 'Morales', 'Vázquez', 'Castillo', 'Jiménez', 'Ortiz', 'Gutiérrez', 'Núñez', 'Chávez'];
const STREETS = ['Avenida Juárez', 'Calle Morelos', 'Avenida Insurgentes', 'Calle Hidalgo', 'Boulevard Las Palmas',
  'Calle Bolívar', 'Avenida San Martín', 'Calle Los Olivos', 'Avenida Reforma', 'Calle Zaragoza'];
const AREA = ['213', '305', '312', '346', '407', '415', '512', '602', '702', '713', '786', '915', '956'];

const pick = (arr, rand) => arr[Math.floor(rand() * arr.length)];
const int = (min, max, rand) => min + Math.floor(rand() * (max - min + 1));
const pad = (n, len) => String(n).padStart(len, '0');

export function formatPhone(d) {
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

export function formatMoney(cents) {
  const [whole, frac] = (cents / 100).toFixed(2).split('.');
  return '$' + Number(whole).toLocaleString('en-US') + '.' + frac;
}

/** One random item: { category, answer (display), spoken (TTS text), value (for checking) } */
export function makeItem(category, rand = Math.random) {
  switch (category) {
    case 'name': {
      const name = `${pick(FIRST, rand)} ${pick(LAST, rand)}`;
      return { category, answer: name, spoken: name, value: name };
    }
    case 'phone': {
      const d = pick(AREA, rand) + pad(int(200, 999, rand), 3) + pad(int(0, 9999, rand), 4);
      return { category, answer: formatPhone(d), spoken: phoneToWords(d, rand() < 0.5 ? 'digits' : 'pairs'), value: d };
    }
    case 'account': {
      const d = pad(int(10000000, 99999999, rand), 8);
      return { category, answer: d, spoken: `${digitsToWords(d.slice(0, 4))}… ${digitsToWords(d.slice(4))}`, value: d };
    }
    case 'address': {
      const street = pick(STREETS, rand);
      const n = int(1, 2999, rand);
      return { category, answer: `${street} ${n}`, spoken: `${street} número ${numberToWords(n)}`, value: { street, n } };
    }
    case 'date': {
      const y = rand() < 0.6 ? int(1950, 2008, rand) : int(2025, 2027, rand);
      const m = int(1, 12, rand);
      const d = int(1, 28, rand);
      return { category, answer: `${pad(d, 2)}/${pad(m, 2)}/${y}`, spoken: dateToWords(d, m, y), value: { d, m, y } };
    }
    case 'amount': {
      const cents = rand() < 0.3 ? int(5, 2500, rand) * 100 : int(500, 250000, rand);
      return { category, answer: formatMoney(cents), spoken: moneyToWords(cents), value: cents };
    }
    default:
      throw new Error('Unknown category ' + category);
  }
}

// ---- Parsing typed answers ---------------------------------------------------

export function parseDate(input) {
  const s = stripAccents(String(input).toLowerCase()).trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return { d: +m[3], m: +m[2], y: +m[1] };
  m = s.match(/^(\d{1,2})\s*[/.\-\s]\s*(\d{1,2})\s*[/.\-\s]\s*(\d{4})$/);
  if (m) return { d: +m[1], m: +m[2], y: +m[3] };
  m = s.match(/^(\d{1,2}|primero|1ro|1o)\s*(?:de\s+)?([a-z]+)\s*(?:de|del)?\s*(\d{4})$/);
  if (m) {
    const name = m[2] === 'setiembre' ? 'septiembre' : m[2]; // both spellings are accepted
    const month = MONTHS.indexOf(name) + 1 || (name.length >= 3 && MONTHS.findIndex(x => x.startsWith(name.slice(0, 3))) + 1);
    if (!month) return null;
    const d = /^\d+$/.test(m[1]) ? +m[1] : 1;
    return { d, m: month, y: +m[3] };
  }
  return null;
}

export function parseAmount(input) {
  let s = String(input).toLowerCase().replace(/(us)?\$|usd|d[oó]lares?|\s/g, '');
  if (!/^[\d.,]+$/.test(s)) return null;
  const lastComma = s.lastIndexOf(','), lastDot = s.lastIndexOf('.');
  if (lastComma > lastDot && /,\d{1,2}$/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); // 1.234,50
  else s = s.replace(/,/g, '');                                                             // 1,234.50
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  return Math.round(parseFloat(s) * 100);
}

const ADDR_ABBR = { av: 'avenida', ave: 'avenida', avda: 'avenida', blvd: 'boulevard', bulevar: 'boulevard', c: 'calle', cll: 'calle' };

function addressKey(s) {
  return normalize(s).replace(/#/g, ' ').split(' ').filter(Boolean)
    .filter(w => !['numero', 'número', 'no', 'num', 'n'].includes(w))
    .map(w => ADDR_ABBR[w] || w).join(' ');
}

/** Returns 'correct' | 'almost' | 'wrong' */
export function checkItem(item, input) {
  const raw = String(input).trim();
  if (!raw) return WRONG;
  switch (item.category) {
    case 'name':
      return checkAnswer(raw, item.value).result;
    case 'phone':
    case 'account':
      return raw.replace(/\D/g, '') === item.value ? CORRECT : WRONG;
    case 'address': {
      const want = addressKey(`${item.value.street} ${item.value.n}`), got = addressKey(raw);
      if (got === want) return CORRECT;
      return stripAccents(got) === stripAccents(want) ? ALMOST : WRONG;
    }
    case 'date': {
      const p = parseDate(raw);
      const v = item.value;
      return p && p.d === v.d && p.m === v.m && p.y === v.y ? CORRECT : WRONG;
    }
    case 'amount':
      return parseAmount(raw) === item.value ? CORRECT : WRONG;
    default:
      return WRONG;
  }
}
