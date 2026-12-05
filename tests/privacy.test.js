import { group, test, eq, ok } from './harness.js';
import { donationsEnabled } from '../js/ui/support.js';
import { DONATE_URL, CONTACT_EMAIL, GCASH_QR } from '../js/config.js';

const isNode = typeof process !== 'undefined' && !!process.versions?.node;

group('privacy and support', () => {
  test('donation buttons only appear once a Ko-fi link or GCash QR is set', () => {
    eq(donationsEnabled(), /^https:\/\//.test(DONATE_URL) || !!GCASH_QR);
  });
  test('the GCash QR picture exists and is saved for offline use', async () => {
    if (!isNode || !GCASH_QR) return;
    const { access } = await import('node:fs/promises');
    await access(new URL('../' + GCASH_QR, import.meta.url));
    const { offlineFiles } = await import('../tools/build-offline.js');
    ok((await offlineFiles()).includes(GCASH_QR), 'not in the offline copy: ' + GCASH_QR);
  });
  test('contact email, when set, looks like an email address', () => {
    ok(!CONTACT_EMAIL || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(CONTACT_EMAIL), 'CONTACT_EMAIL is not an email address');
  });
  test('every outside service the site contacts is named on the privacy page', async () => {
    if (!isNode) return;
    const { readFile } = await import('node:fs/promises');
    const { offlineFiles } = await import('../tools/build-offline.js');
    const page = await readFile(new URL('../js/features/privacy.js', import.meta.url), 'utf8');
    const NAMES = {
      'fonts.googleapis.com': 'Google Fonts', 'fonts.gstatic.com': 'Google Fonts', 'esm.sh': 'esm.sh',
      'api.mymemory.translated.net': 'MyMemory', 'mymemory.translated.net': 'MyMemory', 'supabase.co': 'Supabase',
      'youtube-nocookie.com': 'YouTube', 'youtube.com': 'YouTube',
    };
    const hosts = new Set();
    for (const f of await offlineFiles()) {
      if (!/\.(js|html)$/.test(f) || f.startsWith('data/') || f.startsWith('content/')) continue;
      const src = await readFile(new URL('../' + f, import.meta.url), 'utf8');
      for (const m of src.matchAll(/https:\/\/([a-z0-9.-]+)/gi)) hosts.add(m[1].toLowerCase());
    }
    const unexplained = [...hosts].filter(host => {
      const key = Object.keys(NAMES).find(k => host === k || host.endsWith('.' + k));
      if (!key) return !/^(www\.w3\.org|ko-fi\.com|example\.com)$/.test(host); // not contacted by the site
      return !page.includes(NAMES[key]);
    });
    eq(unexplained, []);
  });
});
