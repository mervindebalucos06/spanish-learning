// Practice content per level. A level without a loader shows "Content coming soon".
// Each content module exports one or more exam sets: export const SETS = [{ id, title, tests: { <testId>: [tasks] } }]
// Test ids match data/dele-config.js.
export const CONTENT = {
  // A1: () => import('./a1.js'),
  // A2: () => import('./a2.js'),
  // B1: () => import('./b1.js'),
  // B2: () => import('./b2.js'),
  // C1: () => import('./c1.js'),
  // C2: () => import('./c2.js'),
};

export const hasContent = level => typeof CONTENT[level] === 'function';
