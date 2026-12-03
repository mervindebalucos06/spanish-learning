// Adds a row of Spanish character buttons under every text input / textarea,
// including ones created later (a MutationObserver watches the page).
// Opt out with data-accents="off".

const CHARS = ['á', 'é', 'í', 'ó', 'ú', 'ñ', 'ü', '¿', '¡'];
const SELECTOR = 'input[type="text"], input[type="search"], input:not([type]), textarea';

function insertAtCursor(input, text) {
  const start = input.selectionStart ?? input.value.length;
  const end = input.selectionEnd ?? start;
  input.setRangeText(text, start, end, 'end');
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.focus();
}

function buildBar(input) {
  const bar = document.createElement('div');
  bar.className = 'accent-bar';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Insert Spanish characters');
  let upper = false;

  const shift = document.createElement('button');
  shift.type = 'button';
  shift.className = 'accent-key shift';
  shift.textContent = '⇧';
  shift.title = 'Capital letter';
  shift.setAttribute('aria-pressed', 'false');
  shift.tabIndex = -1;

  const keys = CHARS.map(ch => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'accent-key';
    b.textContent = ch;
    b.dataset.char = ch;
    b.tabIndex = -1; // keep Tab moving between real fields
    b.setAttribute('aria-label', `Insert ${ch}`);
    return b;
  });

  const setUpper = v => {
    upper = v;
    shift.setAttribute('aria-pressed', String(v));
    shift.classList.toggle('active', v);
    for (const b of keys) b.textContent = v ? b.dataset.char.toUpperCase() : b.dataset.char;
  };

  // Prevent the buttons from stealing focus, so the mobile keyboard stays open.
  bar.addEventListener('pointerdown', e => e.preventDefault());
  bar.addEventListener('mousedown', e => e.preventDefault());
  shift.addEventListener('click', () => setUpper(!upper));
  for (const b of keys) {
    b.addEventListener('click', () => {
      insertAtCursor(input, b.textContent);
      if (upper) setUpper(false);
    });
  }

  bar.append(...keys, shift);
  return bar;
}

function attach(input) {
  if (input.dataset.accents === 'off' || input.dataset.accentsAttached) return;
  input.dataset.accentsAttached = '1';
  const hadFocus = document.activeElement === input; // moving a node blurs it
  const wrap = document.createElement('div');
  wrap.className = 'accent-field';
  input.replaceWith(wrap);
  wrap.append(input, buildBar(input));
  if (hadFocus) input.focus();
}

function scan(root) {
  if (root.matches?.(SELECTOR)) attach(root);
  root.querySelectorAll?.(SELECTOR).forEach(attach);
}

export function initAccentBars(root = document.body) {
  scan(root);
  new MutationObserver(mutations => {
    for (const m of mutations) for (const n of m.addedNodes) if (n.nodeType === 1) scan(n);
  }).observe(root, { childList: true, subtree: true });
}
