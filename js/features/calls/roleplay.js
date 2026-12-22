import { h, segmented, shuffle, emptyState } from '../../ui/dom.js';
import * as store from '../../store.js';
import { ROLEPLAYS, GROUPS } from '../../../data/roleplays.js';
import { scoreTyped, nextTurnId, summarize, ACC_LABEL, POL_LABEL } from '../../lib/roleplay.js';
import { playButton, currentRate, stopAll } from '../../ui/play-button.js';
import { speak, ttsSupported } from '../../ui/speech.js';

export function mount(body, params) {
  const rp = ROLEPLAYS.find(r => r.id === params[0]);
  if (params[0] && !rp) body.append(emptyState('Call not found', null, h('a', { class: 'btn', href: '#/calls/roleplay' }, 'All calls')));
  else if (rp) renderIntro(body, rp);
  else renderList(body);
}

function renderList(body) {
  const best = store.getRecord('roleplay');
  body.append(
    h('p', { class: 'muted' }, 'Handle a scripted customer call. Pick a reply, or type your own, and get feedback on accuracy and politeness.'),
    ...GROUPS.map(([g, name]) => h('section', { style: 'margin-top:1.25rem' },
      h('h2', { class: 'small muted', style: 'text-transform:uppercase;letter-spacing:.08em' }, name),
      h('div', { class: 'grid' }, ROLEPLAYS.filter(r => (r.group || 'service') === g).map(r => h('a', { class: 'card theme-card', href: `#/calls/roleplay/${r.id}` },
        h('span', { class: 'theme-icon', 'aria-hidden': 'true' }, r.icon),
        h('div', {},
          h('div', { class: 'theme-name' }, r.title),
          h('div', { class: 'muted small' }, r.brief),
          h('div', { class: 'small', style: 'margin-top:.35rem' },
            h('span', { class: 'chip' }, r.caller), ' ',
            best[r.id] && h('span', { class: 'chip primary' }, `Best ${best[r.id].overall}%`)))))))));
}

function renderIntro(body, rp) {
  const s = store.getSettings();
  let mode = s.ccRpMode || 'choose';
  let autoplay = s.ccAutoplay ?? true;
  body.append(
    h('a', { href: '#/calls/roleplay', class: 'btn ghost small', style: 'margin-bottom:.5rem' }, '← All calls'),
    h('div', { class: 'card stack' },
      h('h2', { style: 'margin:0' }, rp.icon, ' ', rp.title, ' ', h('span', { class: 'muted small', lang: 'es' }, rp.es)),
      h('p', { style: 'margin:0' }, h('strong', {}, 'Caller: '), rp.caller, '. ', rp.brief),
      h('div', { class: 'option-row' }, h('span', { class: 'option-label' }, 'Your replies'),
        segmented('Reply mode', [['choose', 'Choose'], ['type', 'Type my own']], mode, v => { mode = v; store.updateSettings({ ccRpMode: v }); })),
      h('div', { class: 'option-row' }, h('span', { class: 'option-label' }, 'Read the customer aloud'),
        segmented('Read aloud', [[true, 'On'], [false, 'Off']], autoplay, v => { autoplay = v; store.updateSettings({ ccAutoplay: v }); })),
      h('p', { class: 'small muted', style: 'margin:0' }, 'Typed replies are checked with simple rules: the key information for each step, plus formal usted. A model answer is always shown.'),
      h('button', { class: 'btn primary block', type: 'button', onclick: () => run(body, rp, mode, autoplay) }, 'Start the call')));
}

function badge(kind, score) {
  const labels = kind === 'acc' ? ACC_LABEL : POL_LABEL;
  const cls = ['wrong', 'almost', 'correct'][score];
  return h('span', { class: `score-badge sb-${cls}` }, kind === 'acc' ? 'Accuracy: ' : 'Politeness: ', labels[score]);
}

function run(body, rp, mode, autoplay) {
  body.replaceChildren();
  const results = []; // { turnId, acc, pol, said, model }
  const chat = h('div', { class: 'chat', 'aria-live': 'polite' });
  const panel = h('div', { class: 'turn-panel' });
  body.append(
    h('div', { class: 'row spread', style: 'margin-bottom:.5rem' },
      h('strong', {}, rp.icon, ' ', rp.title),
      h('button', { class: 'btn ghost small', type: 'button', onclick: () => { stopAll(); body.replaceChildren(); renderIntro(body, rp); } }, 'Hang up')),
    chat, panel);

  function customerBubble(turn) {
    const en = h('div', { class: 'bubble-en small', hidden: true }, turn.en);
    const enBtn = h('button', { type: 'button', class: 'btn ghost small en-toggle', onclick: () => { en.hidden = !en.hidden; enBtn.textContent = en.hidden ? 'EN' : 'Hide EN'; } }, 'EN');
    chat.append(h('div', { class: 'bubble customer' },
      h('div', { class: 'bubble-who small' }, rp.caller),
      h('div', { class: 'bubble-text', lang: 'es' }, turn.customer),
      en,
      h('div', { class: 'bubble-tools' }, playButton(turn.customer, { label: 'Play customer line' }), enBtn)));
    if (autoplay && ttsSupported()) speak(turn.customer, { rate: currentRate() });
  }

  function agentBubble(text) {
    chat.append(h('div', { class: 'bubble agent' }, h('div', { class: 'bubble-who small' }, 'You'), h('div', { class: 'bubble-text', lang: 'es' }, text)));
  }

  function showTurn(id) {
    const turn = rp.turns[id];
    customerBubble(turn);
    if (turn.end) return finish();

    panel.replaceChildren(h('div', { class: 'task small' }, h('strong', {}, 'Your goal: '), turn.task));
    let answered = false;

    const respond = (said, acc, pol, extra, next) => {
      if (answered) return;
      answered = true;
      stopAll();
      agentBubble(said);
      results.push({ turnId: id, acc, pol, said, model: turn.model, task: turn.task });
      const isBest = acc === 2 && pol === 2;
      const cont = h('button', { class: 'btn primary block', type: 'button', onclick: () => showTurn(next) }, 'Continue →');
      panel.replaceChildren(
        h('div', { class: `feedback fb-${isBest ? 'correct' : acc + pol >= 2 ? 'almost' : 'wrong'}` },
          h('div', { class: 'row' }, badge('acc', acc), badge('pol', pol)),
          extra,
          !isBest && h('div', { class: 'fb-answer' }, 'A strong reply: ', h('strong', { lang: 'es' }, turn.model))),
        cont);
      cont.focus();
      cont.scrollIntoView({ block: 'nearest' });
    };

    if (mode === 'choose') {
      const opts = shuffle(turn.options);
      panel.append(h('div', { class: 'options' }, opts.map((o, i) => h('button', {
        class: 'btn option', type: 'button', lang: 'es',
        onclick: () => respond(o.text, o.acc, o.pol, h('p', { class: 'fb-note' }, o.note), nextTurnId(turn, o)),
      }, h('span', { class: 'option-key', 'aria-hidden': 'true' }, i + 1), o.text))));
    } else {
      const input = h('textarea', { rows: 3, lang: 'es', placeholder: 'Escriba su respuesta…', 'aria-label': 'Your reply', spellcheck: 'false' });
      const send = () => {
        const v = input.value.trim();
        if (!v) { input.focus(); return; }
        const r = scoreTyped(turn, v);
        const extra = h('div', { class: 'fb-note' },
          r.missing.length ? h('p', {}, 'Missing: ', r.missing.join('; '), '.') : h('p', {}, 'All the key information is there.'),
          r.informal.length ? h('p', {}, 'Informal (tú) words: ', h('strong', { lang: 'es' }, r.informal.join(', ')), '. Use usted forms.') : null,
          !r.informal.length && !r.polite.length ? h('p', {}, 'Add a courtesy marker, such as "por favor", "con gusto" or "disculpe".') : null);
        respond(v, r.acc, r.pol, extra, turn.next);
      };
      input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
      panel.append(input, h('button', { class: 'btn primary block', type: 'button', onclick: send, style: 'margin-top:.5rem' }, 'Send reply'));
      input.focus();
    }
    panel.scrollIntoView({ block: 'nearest' });
  }

  function finish() {
    const sum = summarize(results);
    const rec = store.getRecord('roleplay');
    const isBest = !rec[rp.id] || sum.overall > rec[rp.id].overall;
    if (isBest) store.setRecord('roleplay', { ...rec, [rp.id]: { ...sum, mode } });
    store.logRoleplay();
    const review = results.filter(r => r.acc < 2 || r.pol < 2);

    panel.replaceChildren(h('div', { class: 'card stack', style: 'margin-top:1rem' },
      h('h2', { style: 'margin:0' }, 'Call complete'),
      h('div', { class: 'stat-row' },
        h('div', { class: 'stat' }, h('b', {}, `${sum.acc}%`), h('span', {}, 'accuracy')),
        h('div', { class: 'stat' }, h('b', {}, `${sum.pol}%`), h('span', {}, 'politeness')),
        h('div', { class: 'stat' }, h('b', {}, `${sum.overall}%`), h('span', {}, isBest ? 'overall · new best!' : 'overall'))),
      review.length
        ? h('div', {}, h('h3', {}, 'Worth practising'),
          h('ul', { class: 'list' }, review.map(r => h('li', { class: 'list-item' }, h('div', { class: 'list-main' },
            h('div', { class: 'small muted' }, r.task),
            h('div', { class: 'en', lang: 'es' }, 'You: ', r.said),
            h('div', { class: 'es', lang: 'es' }, r.model))))))
        : h('p', {}, '¡Excelente! Every reply was accurate and formal.'),
      h('div', { class: 'btn-row' },
        h('a', { class: 'btn', href: '#/calls/roleplay' }, 'Other calls'),
        h('button', { class: 'btn primary', type: 'button', onclick: () => run(body, rp, mode, autoplay) }, 'Take the call again'))));
    panel.scrollIntoView({ block: 'nearest' });
  }

  showTurn(rp.start);
}
