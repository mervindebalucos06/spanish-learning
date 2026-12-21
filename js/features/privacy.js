import { h } from '../ui/dom.js';
import { CONTACT_EMAIL } from '../config.js';

export const PRIVACY_UPDATED = '10 December 2026';

const section = (title, ...body) => h('section', { class: 'card stack privacy-section' }, h('h2', {}, title), ...body);
const p = (...c) => h('p', {}, ...c);
const list = items => h('ul', {}, items.map(i => h('li', {}, i)));

export function contactLink() {
  return CONTACT_EMAIL
    ? h('a', { href: `mailto:${CONTACT_EMAIL}` }, CONTACT_EMAIL)
    : h('span', {}, 'the site owner (contact address coming soon)');
}

export function mount(root) {
  root.append(
    h('div', { class: 'page-head' },
      h('h1', {}, 'Privacy'),
      h('p', {}, `How Hablalia handles your information. Last updated ${PRIVACY_UPDATED}.`)),

    h('div', { class: 'card privacy-summary' },
      h('h2', {}, 'In short'),
      list([
        'You can try the whole site free for 7 days, with or without an account. After that, the daily essentials stay free forever (progress and streaks, the daily challenge, A1 and A2 lessons, Word of the Day, videos, some flashcards, stories and verb practice); the rest costs a small payment by GCash or PayPal, and paying needs an account.',
        'If you sign in, we keep your name, email, profile photo and practice progress so you can use them on any device.',
        'No ads and no tracking cookies. We count page visits anonymously, without cookies. We never sell your information.',
        'You can delete your saved progress yourself, or ask us to delete your account.',
      ])),

    section('Without an account',
      p('Your cards, scores, streak and settings are saved in your browser’s storage on your device. They are not sent to us. ',
        'The site also keeps a copy of its own pages on your device so it works offline; that copy contains no personal information.'),
      p('Clearing your browser data deletes this progress. Settings → Backup lets you export a copy.')),

    section('With an account',
      p('Signing in uses your Google account. From Google we receive your name, email address and profile photo. ',
        'We never see your Google password.'),
      p('We then store, linked to your account:'),
      list([
        'your name, email address and profile photo;',
        'your practice data: flashcards, course progress, verb and quiz scores, the questions you got wrong (My mistakes), the stories you have read, how many minutes of Spanish you read, heard and watched each day, DELE practice results and settings;',
        'a short summary (streak, last active day, number of reviews) so the site administrator can follow learners’ progress.',
      ]),
      p('This is stored with Supabase, the database service the site uses. You can see and change your own data; ',
        'the site administrator can see the name, email and progress summary of everyone who signs in. ',
        'A small sign-in token is kept in your browser so you stay signed in.')),

    section('Suggestions you send',
      p('When you use “Suggest a feature”, we store your message, the kind of message, the page you came from and the date. ',
        'If you are signed in, it is linked to your account (name and email) so you can see what happened to it; if not, your name and email are stored only if you type them.'),
      p('Only the site administrator reads suggestions. If an idea is built, the administrator writes a short public note about what was built; ',
        'your own words, name and email are never shown to other people. Ask ', contactLink(), ' to delete a suggestion.')),

    section('Payments',
      p('Hablalia is free for the first 7 days. If you are signed in, the trial is linked to your account; without an account, its start date is kept in your browser. ',
        'After the trial, you can pay by GCash (in the Philippines) or PayPal for a number of days of access. There are no automatic charges.'),
      p('When you report a payment, we store the GCash reference number or PayPal transaction ID, the amount, the name or email you typed for your GCash or PayPal account and the date, linked to your account, ',
        'and the date your access ends. The administrator is notified by email, keeps a private payment log in Google Sheets (see “Other services” below), and compares this with the payments received in GCash or PayPal. We never see your GCash PIN, PayPal password, card details or balance. ',
        'GCash (G-Xchange, Inc.) and PayPal handle the payment itself under their own privacy policies. Payment records are kept for as long as the law requires for business records.')),

    section('Leaderboard and invites',
      p('The weekly leaderboard is optional. If you join, we store the name you choose for it and your points for each week, linked to your account. ',
        'Other signed-in learners see only that name and your points, never your email or photo. Leaving the leaderboard deletes your name and points from every week.'),
      p('If you invite friends, we store your invite code and, for each friend who signs up with it, that they joined through you and when. ',
        'Your friend can’t see your email, and you can’t see theirs; you see only how many friends joined. The administrator can see who invited whom.')),

    section('Reviews',
      p('If you write a review, we store your star rating, your words, the name you chose to show and the date (and your account, if you are signed in). ',
        'It appears on the site only if you ticked the box allowing it and the administrator approved it. Ask ', contactLink(), ' to remove your review.')),

    section('Notifications',
      p('Notifications are off unless you turn them on and your browser asks you to allow them. If you do, we store for that device: ',
        'the push address your browser gives us, your time zone, the reminder time and the kinds of notification you chose, ',
        'and your last practice day, streak and number of cards due (so the reminder can mention them and is skipped on days you’ve practised). ',
        'If you are signed in, it is linked to your account.'),
      p('Notifications are delivered by your browser’s push service (Google for Chrome and Android, Apple for iPhone and Safari, Mozilla for Firefox, Microsoft for Edge). ',
        'Turning them off in Settings → Notifications deletes this device’s entry.')),

    section('Visit counts',
      p('We use Vercel Web Analytics to count visits: which pages are opened, which website or app sent you here, and your country, browser, device type and operating system. ',
        'It uses no cookies and does not identify you or follow you to other websites. Your IP address is used only to make a temporary code (reset every day) that stops one visit being counted twice; it is not stored.')),

    section('Deleting your data',
      list([
        'Account page → “Delete my saved progress” removes your progress from your account at once.',
        ['To delete your account completely (including your name and email), contact ', contactLink(), '. We do it within 30 days.'],
        'Signing out removes your progress from that browser; it stays in your account until you delete it.',
      ])),

    section('Other services the site uses',
      p('Some features rely on other companies. They receive only what is needed for the feature, under their own privacy policies:'),
      list([
        [h('strong', {}, 'Vercel'), ' hosts the site and counts visits (see “Visit counts” above). Like any web host, it records technical logs such as your IP address and browser type.'],
        [h('strong', {}, 'Google Fonts'), ' supplies the site’s typeface, so Google receives your IP address when it loads.'],
        [h('strong', {}, 'Google and Supabase'), ' handle signing in.'],
        [h('strong', {}, 'esm.sh'), ' delivers the sign-in code library to your browser.'],
        [h('strong', {}, 'YouTube'), ' plays the videos in the Videos feed, in its privacy-enhanced mode (youtube-nocookie.com). A video loads only when it is on your screen; YouTube then receives your IP address and may show ads, under Google’s privacy policy.'],
        [h('strong', {}, 'MyMemory'), ' translates what you type in the online translator. Don’t type personal details there; the offline dictionary sends nothing.'],
        [h('strong', {}, 'Your browser’s speech services:'), ' audio uses voices on your device. Speaking practice uses your browser’s speech recognition, which in Chrome and Edge sends your voice to Google or Microsoft to turn it into text. Hablalia never stores recordings.'],
        [h('strong', {}, 'GCash'), ' handles payments, which happen in your GCash app, not on this site. We see what GCash shows a receiver, such as your name and the amount.'],
        [h('strong', {}, 'PayPal'), ' handles payments from outside the Philippines, in the PayPal app or website, not on this site. We see what PayPal shows a receiver, such as your name, email address and the amount.'],
        [h('strong', {}, 'Make.com and Google (Gmail and Google Sheets)'), ' tell the administrator when a payment is reported: the reference number or transaction ID, amount, GCash or PayPal name, date and account code are emailed to the administrator and added to a private payment log.'],
      ].filter(Boolean))),

    section('Children',
      p('If you are under 16, ask a parent or guardian before creating an account.')),

    section('Changes and contact',
      p('If this policy changes, the date at the top will change too. Questions? Contact ', contactLink(), '.')),
  );
}
