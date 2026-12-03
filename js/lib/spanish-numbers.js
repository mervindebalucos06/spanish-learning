// Spanish number words, plus spoken forms for the call-center listening drill
// (digits, phone numbers, dates, money). Neutral Latin American conventions.

const UNITS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve',
  'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve',
  'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
const TENS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const HUNDREDS = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];

// "uno" shortens before a noun or before mil/millones: un dólar, veintiún mil, treinta y un millones.
function apocope(words) {
  return words.replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un');
}

function under1000(n, short = false) {
  let out;
  if (n < 30) out = UNITS[n];
  else if (n < 100) out = TENS[Math.floor(n / 10)] + (n % 10 ? ' y ' + UNITS[n % 10] : '');
  else if (n === 100) out = 'cien';
  else out = HUNDREDS[Math.floor(n / 100)] + (n % 100 ? ' ' + under1000(n % 100) : '');
  return short ? apocope(out) : out;
}

/**
 * Integer to Spanish words, 0 – 999,999,999.
 * @param {number} n
 * @param {{short?: boolean}} [opts] short: use "un"/"veintiún" (before a noun)
 */
export function numberToWords(n, { short = false } = {}) {
  if (!Number.isInteger(n) || n < 0 || n > 999_999_999) throw new RangeError('Unsupported number: ' + n);
  if (n < 1000) return under1000(n, short);

  const millions = Math.floor(n / 1_000_000);
  const thousands = Math.floor((n % 1_000_000) / 1000);
  const rest = n % 1000;
  const parts = [];
  if (millions) parts.push(millions === 1 ? 'un millón' : under1000(millions, true) + ' millones');
  if (thousands) parts.push(thousands === 1 ? 'mil' : under1000(thousands, true) + ' mil');
  if (rest) parts.push(under1000(rest, short));
  return parts.join(' ');
}

const DIGIT = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];

// "0142" -> "cero, uno, cuatro, dos" (commas make the voice pause between digits)
export function digitsToWords(str) {
  return [...String(str)].filter(c => /\d/.test(c)).map(d => DIGIT[d]).join(', ');
}

// Pairs, as many agents hear them: "14" -> "catorce", "05" -> "cero cinco"
function pairWords(pair) {
  return pair[0] === '0' ? `cero ${DIGIT[pair[1]]}` : numberToWords(Number(pair));
}

/**
 * Spoken form of a 10-digit US/MX phone number.
 * style 'digits': every digit; style 'pairs': area code digit by digit, then 3 digits, then two pairs.
 */
export function phoneToWords(digits, style = 'digits') {
  const d = String(digits).replace(/\D/g, '');
  if (d.length !== 10) throw new Error('Expected 10 digits: ' + digits);
  const area = digitsToWords(d.slice(0, 3));
  if (style === 'digits') return `${area}… ${digitsToWords(d.slice(3, 6))}… ${digitsToWords(d.slice(6))}`;
  return `${area}… ${digitsToWords(d.slice(3, 6))}… ${pairWords(d.slice(6, 8))}, ${pairWords(d.slice(8))}`;
}

export const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

// (15, 3, 2025) -> "quince de marzo de dos mil veinticinco"; day 1 -> "primero de …"
export function dateToWords(day, month, year) {
  const d = day === 1 ? 'primero' : numberToWords(day);
  return `${d} de ${MONTHS[month - 1]} de ${numberToWords(year)}`;
}

// 12550 cents -> "ciento veinticinco dólares con cincuenta centavos"
export function moneyToWords(cents) {
  const dollars = Math.floor(cents / 100);
  const c = cents % 100;
  const d = dollars === 1 ? 'un dólar' : `${numberToWords(dollars, { short: true })} dólares`;
  if (!c) return d;
  return `${d} con ${c === 1 ? 'un centavo' : numberToWords(c, { short: true }) + ' centavos'}`;
}

// Words for digits that speech recognition may return as numerals.
export function digitsInTextToWords(text) {
  return String(text).replace(/\d+/g, m => (m.length > 9 ? digitsToWords(m).replace(/,/g, '') : numberToWords(Number(m))));
}
