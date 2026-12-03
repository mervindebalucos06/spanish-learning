// Minimal test harness that runs both in Node (tests/run.js) and in the browser (tests/index.html).

const tests = [];
let currentGroup = '';

export function group(name, fn) {
  currentGroup = name;
  fn();
  currentGroup = '';
}

export function test(name, fn) {
  tests.push({ name: currentGroup ? `${currentGroup} › ${name}` : name, fn });
}

export function eq(actual, expected, msg = '') {
  const a = JSON.stringify(actual), e = JSON.stringify(expected);
  if (a !== e) throw new Error(`${msg ? msg + ': ' : ''}expected ${e}, got ${a}`);
}

export function ok(cond, msg = 'expected truthy') {
  if (!cond) throw new Error(msg);
}

export async function runAll(log = console.log) {
  let pass = 0;
  const failures = [];
  for (const t of tests) {
    try {
      await t.fn();
      pass++;
    } catch (e) {
      failures.push(t.name);
      log(`✗ ${t.name}\n    ${e.message}`);
    }
  }
  log(`\n${pass} passed, ${failures.length} failed (${tests.length} total)`);
  return { pass, fail: failures.length };
}
