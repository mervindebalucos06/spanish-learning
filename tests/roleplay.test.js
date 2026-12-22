import { group, test, eq, ok } from './harness.js';
import { ROLEPLAYS } from '../data/roleplays.js';
import { scoreTyped, summarize } from '../js/lib/roleplay.js';
import { analyzePoliteness } from '../js/lib/politeness.js';
import { computeStreak, recordListen, recordSpeak, recordSpell, recordRoleplay, ccSummary } from '../js/lib/stats.js';

group('role-play data', () => {
  test('customer-service and IT-support scenarios', () => {
    eq(ROLEPLAYS.map(r => r.id), ['billing', 'outage', 'password', 'angry', 'slow-pc', 'printer', 'wifi', 'mailbox', 'vpn', 'phishing']);
    ok(ROLEPLAYS.every(r => !r.group || ['service', 'tech'].includes(r.group)));
    eq(new Set(ROLEPLAYS.map(r => r.id)).size, ROLEPLAYS.length);
  });
  for (const rp of ROLEPLAYS) {
    test(`${rp.id}: every path reaches the end, every link exists`, () => {
      ok(rp.turns[rp.start], 'start exists');
      const seen = new Set();
      const walk = id => {
        if (seen.has(id)) return;
        seen.add(id);
        const t = rp.turns[id];
        ok(t, `missing turn ${id}`);
        if (t.end) return;
        ok(rp.turns[t.next], `${id}.next -> ${t.next}`);
        walk(t.next);
        for (const o of t.options) if (o.next) { ok(rp.turns[o.next], `${id} option -> ${o.next}`); walk(o.next); }
      };
      walk(rp.start);
      eq(Object.keys(rp.turns).filter(k => !seen.has(k)), [], 'unreachable turns');
    });
    test(`${rp.id}: turns are complete`, () => {
      for (const [id, t] of Object.entries(rp.turns)) {
        ok(t.customer && t.en, `${id} customer/en`);
        if (t.end) continue;
        ok(t.task && t.model && t.keys.length, `${id} task/model/keys`);
        eq(t.options.length, 3, `${id} options`);
        eq(t.options[0].text, t.model, `${id}: first option is the model`);
        ok(t.options.every(o => o.note && [0, 1, 2].includes(o.acc) && [0, 1, 2].includes(o.pol)), `${id} option fields`);
        eq(new Set(t.options.map(o => o.text)).size, 3, `${id} distinct options`);
      }
    });
    test(`${rp.id}: model answers are formal and pass their own typed check`, () => {
      for (const [id, t] of Object.entries(rp.turns)) {
        if (t.end) continue;
        const r = scoreTyped(t, t.model);
        eq([id, r.acc, r.pol, r.missing], [id, 2, 2, []]);
      }
    });
    test(`${rp.id}: politeness scores agree with the checker`, () => {
      for (const [id, t] of Object.entries(rp.turns)) {
        if (t.end) continue;
        for (const o of t.options) {
          const informal = analyzePoliteness(o.text).informal.length > 0;
          if (o.pol === 2) eq([id, o.text, informal], [id, o.text, false]);
          // informal-but-accurate options must actually be caught by the checker
          if (o.pol === 0 && o.acc === 2) eq([id, o.text, informal], [id, o.text, true]);
        }
      }
    });
  }
});

group('typed replies', () => {
  const turn = ROLEPLAYS[0].turns.t1;
  test('formal and complete', () => {
    const r = scoreTyped(turn, 'Con gusto. ¿Me podría dar su número de cuenta, por favor?');
    eq([r.acc, r.pol], [2, 2]);
  });
  test('accent-free typing still matches', () => eq(scoreTyped(turn, 'Con gusto, me podria dar su numero de cuenta').acc, 2));
  test('informal is caught', () => {
    const r = scoreTyped(turn, '¿Me das tu número de cuenta?');
    eq([r.acc, r.pol], [2, 0]);
    eq(r.informal.sort(), ['das', 'tu']);
  });
  test('missing key idea', () => {
    const r = scoreTyped(turn, 'Buenas tardes, con gusto le ayudo.');
    eq([r.acc, r.missing], [0, ['ask for the account number']]);
  });
  test('bare keyword is not a full reply', () => eq(scoreTyped(turn, 'su cuenta').acc, 1));
  test('neutral register', () => eq(scoreTyped(turn, 'Necesito el número de cuenta.').pol, 1));
  test('partial credit with half the ideas', () => {
    const t = ROLEPLAYS[1].turns.t3; // 3 ideas
    eq(scoreTyped(t, 'Por favor, desconecte el módem y espere treinta segundos.').acc, 1);
  });
  test('summary percentages', () => eq(summarize([{ acc: 2, pol: 2 }, { acc: 1, pol: 0 }]), { acc: 75, pol: 50, overall: 63 }));
});

group('call-center activity', () => {
  test('counts towards the streak', () => {
    const a = {};
    recordListen(a, '2026-12-03', 'phone', 'correct');
    recordSpeak(a, '2026-12-02', 90);
    recordRoleplay(a, '2026-12-01');
    eq(computeStreak(a, '2026-12-03').current, 3);
  });
  test('summary aggregates', () => {
    const a = {};
    recordListen(a, '2026-12-03', 'phone', 'correct');
    recordListen(a, '2026-12-02', 'phone', 'wrong');
    recordSpell(a, '2026-12-03', 'almost');
    recordSpeak(a, '2026-12-03', 80);
    recordSpeak(a, '2026-12-03', 100);
    const s = ccSummary(a);
    eq(s.listen.phone.pct, 50);
    eq(s.spell.pct, 100);
    eq(s.speak, { n: 2, avg: 90 });
  });
});
