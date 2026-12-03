import { group, test, eq } from './harness.js';

group('dashboard', () => {
  test('niceScale rounds the axis to clean steps', async () => {
    const { niceScale } = await import('../js/features/dashboard.js');
    eq(niceScale(0), { top: 4, step: 1 });
    eq(niceScale(3), { top: 3, step: 1 });
    eq(niceScale(7), { top: 8, step: 2 });
    eq(niceScale(23), { top: 30, step: 10 });
    eq(niceScale(20), { top: 20, step: 5 });
    eq(niceScale(140), { top: 150, step: 50 });
  });
});
