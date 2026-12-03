// Tiny DOM builder. Text is always set via text nodes, so user-entered card
// content can never inject HTML.

export function h(tag, props, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'value' || k === 'checked' || k === 'selected') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Segmented control: options = [[value, label], ...]
export function segmented(name, options, current, onChange) {
  return h('div', { class: 'segmented', role: 'radiogroup', 'aria-label': name },
    options.map(([value, label]) =>
      h('button', {
        type: 'button',
        role: 'radio',
        'aria-checked': String(value === current),
        class: value === current ? 'active' : '',
        onclick: e => {
          for (const b of e.currentTarget.parentNode.children) {
            b.classList.remove('active');
            b.setAttribute('aria-checked', 'false');
          }
          e.currentTarget.classList.add('active');
          e.currentTarget.setAttribute('aria-checked', 'true');
          onChange(value);
        },
      }, label)));
}

const FEEDBACK = {
  correct: { icon: '✓', title: '¡Correcto!' },
  almost: { icon: '~', title: 'Almost correct — watch the accents' },
  wrong: { icon: '✗', title: 'Not quite' },
};

// Feedback box for a checkAnswer() result.
export function feedback(check, extra) {
  const f = FEEDBACK[check.result];
  const showAnswer = check.result !== 'correct';
  return h('div', { class: `feedback fb-${check.result}`, role: 'status' },
    h('div', { class: 'fb-title' }, h('span', { class: 'fb-icon', 'aria-hidden': 'true' }, f.icon), f.title),
    showAnswer && h('div', { class: 'fb-answer' }, 'Answer: ', h('strong', { lang: 'es' }, check.matched || check.answer)),
    extra);
}

// Text input that submits on Enter. The accent bar is attached automatically.
export function answerInput({ placeholder = 'Type your answer…', lang = 'es', onSubmit }) {
  const input = h('input', {
    type: 'text', class: 'answer-input', placeholder, lang,
    autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false',
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); onSubmit(input.value); }
  });
  return input;
}

export function emptyState(title, text, action) {
  return h('div', { class: 'empty card' }, h('h3', {}, title), text && h('p', { class: 'muted' }, text), action);
}
