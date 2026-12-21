# Hablalia — Spanish practice, A1 → C2

A static Spanish learning site: plain HTML, CSS and JavaScript, with no build step and no backend.
Everything you do is saved in your browser's `localStorage`.

**Live site:** https://spanish-learning-sigma.vercel.app/

## Features

- **Phone layout**: a five-tab bottom bar (Home, Course, Cards, Stories, More). **More** opens a menu listing every
  feature with a one-line description (`js/ui/menu.js`, which also feeds the feature tiles on Home). Home starts with
  your next lesson and due cards, then the daily challenge and Word of the Day, then the feature tiles; the detailed
  charts are folded under "Detailed stats" on phones. Desktop keeps the left sidebar.
- **Course**: a structured A1 → C2 path based on the CEFR and the Instituto Cervantes curriculum plan (PCIC).
  Each level has 10 units of 3 lessons. A lesson has seven steps: goals, vocabulary with audio, one grammar point,
  a reading or dialogue (read aloud), practice (multiple choice, gaps, matching, word order), a speaking or writing task
  with a self-check list, and a 5-question quiz (3 right completes it). Each unit ends with a 10-question review and each
  level with a 20-question test; 70% on the level test unlocks the next level, and the DELE placement quiz can unlock
  levels too. Finishing a lesson adds its words to a Course flashcard deck, and verb tenses unlock in the drills as the
  course reaches them. All six levels, A1 to C2, are complete (180 lessons). See CURRICULUM.md.
- **Learning roadmap** (`#/roadmap`, in the menu (the More menu on phones), on the Course pages, and as a card on Progress): for each level A1 → C2, what you can do by the end
  and a checklist of the grammar, vocabulary and speaking/writing topics to learn (`data/roadmap.js`). Each topic links
  to the lesson that teaches it and ticks off as those lessons are finished. Topics in a level still being written would show as "coming soon".
  It also points to the level's verb tenses, vocabulary themes, readings and DELE practice. A test checks that every
  written lesson appears on the roadmap.
- **My mistakes** (`#/mistakes`, card on Progress, link on Course): every question answered wrong in lesson practice
  and quizzes, unit reviews, level tests, verb drills and theme quizzes is saved (`js/lib/mistakes.js`, up to 300, synced
  with the account like other progress). Practise them in sets of 10, most-missed first; two right answers in a row remove one.
- **Installable app**: `manifest.webmanifest` and the icons in `images/icons/` let learners add the site to the home screen
  or desktop. Settings has an "Install the app" card (a button where the browser offers one, steps for iPhone and Android
  otherwise), and Progress shows an Install banner while the browser offers it.
- **Videos** (`#/videos`, in the menu; under More on phones): a full-screen feed you swipe up through, like TikTok.
  It mixes 29 YouTube Shorts by Spanish teachers and native speakers (`data/videos.js`, played in YouTube's privacy-enhanced
  player, credited and linked to YouTube) with the site's own clips: a word with audio, a grammar or culture tip
  (`data/clips.js`) and quick "what does it mean?" quizzes whose wrong answers go to My mistakes. Only the slide on
  screen has a player. Filters: All / Videos / Words & tips. Offline it shows only the site's own clips.
- **Stories** (`#/stories`, in the menu; a bottom tab on phones): comprehensible input. 26 graded stories and 48 essays
  (`data/stories-a.js`, `data/stories-b.js`; essays A2 to C2 in `data/essays.js`, `data/essays-a2.js`, `data/essays-b.js` and `data/essays-c.js`, with an Essays filter), A1 to C2, each with an English line for every sentence. Tap a word for its
  meaning (story word list `data/story-words.js`, then the site dictionary) and the sentence in English; play reads it
  aloud with the sentence highlighted (slow or normal); "English" shows the translations; a 3-question "¿Lo entendiste?".
  **Listen mode** (`#/stories/<id>/listen`) blurs the text and plays one story after another. **Just right for you**
  picks unread stories at your course level plus one a level up (`js/lib/stories.js`). Course lessons (Text step and the
  quiz result) link to a story that uses their words; the roadmap lists each level's stories.
- **Input time** (`js/lib/input.js`, card on Progress and Stories): minutes of Spanish read (Stories, Reading), heard
  (story audio) and watched (Videos), counted only while the page is visible and in use (`js/ui/input-timer.js`).
  A daily goal (5–60 min), days in a row, total hours and milestones (1, 5, 10, 25, 50, 100… hours).
- **Suggest a feature** (`#/feedback`, in the menu, the footer and a card on Progress): anyone can send an idea,
  a problem or other feedback (stored in the `feedback` table, `supabase/feedback.sql`). Admins manage them on the
  same page; marking one **Built** with a short note adds it to the public “You asked, I built it” list, and the
  learner who asked (if signed in) sees “You asked, I built it!” on Progress. Without the table it offers email.
- **Reviews** (the ⭐ Review choice on `#/feedback`, `#/feedback/review`; `supabase/reviews.sql`): stars, text and a
  display name. Shown in “What learners say” only if the writer agreed and an admin pressed “Show on site”.
- **Phone notifications** (Settings → Notifications, and a prompt on Progress; `js/ui/push.js`): a daily practice
  reminder at a chosen local time (skipped once they've practised), “You asked, I built it!” and admin news.
  Web Push: devices are stored via `supabase/push.sql`; the `send-push` Edge Function
  (`supabase/functions/send-push`) sends them, called every 15 minutes by pg_cron for reminders. iPhone/iPad
  need the site added to the Home Screen first. The VAPID public key is in `js/config.js`; the private key and
  `CRON_SECRET` are Edge Function secrets only.
- **Visit counts**: Vercel Web Analytics (cookieless). Pages live after the `#`, so `js/app.js` reports each one
  with `va('pageview')`; turn it on in Vercel → project → Analytics → Enable.
- **Word of the Day** (`#/word`, with a card on Progress): one of 62 words a day (verbs, nouns, adjectives and
  expressions, A1–B1), the same for everyone and in a fixed order (`data/word-of-day.js`). Each word shows its meaning, syllables and stress,
  audio, forms (gender and plural, or the four adjective forms), three examples with English, common phrases,
  synonyms and antonyms, the word family, a usage tip and its origin. Verbs also get all eleven tenses, the gerund,
  the past participle and the commands. Learners can add the word to their flashcards and look back at the last 30 days.
- **Flashcards** with Leitner spaced repetition (5 boxes: 1, 2, 4, 8 and 16 days).
  Flip or type mode, ES→EN / EN→ES / mixed. Add, edit and delete your own cards.
  ▶ buttons read the Spanish word and the example sentence aloud, and each example shows its English translation
  (all 1,588 built-in examples are translated in `data/example-translations.js`; your own cards have an optional English field).
  Three decks: a General starter deck of 100 A2–B1 words, a Call center deck of 62 terms, and a Course deck filled by the lessons you finish.
  New cards are limited per day for each deck (20 by default; change it in Settings).
- **Verb drills** in eleven tenses: present, preterite, imperfect, future, conditional, present subjunctive,
  plus the advanced present perfect, pluperfect, imperfect subjunctive, future perfect and conditional perfect,
  across 100 regular, stem-changing and irregular verbs (with irregular past participles). Includes full conjugation tables.
- **Vocabulary by level**: 14 themes from A1 (greetings, family, colours and clothes) through B2 (environment, health)
  to C1–C2 (society and politics, everyday and advanced idioms, formal and literary words), each with a 10-question quiz.
  Filter by level.
- **Reading**: 14 graded passages, two at each level from A1 to C2 (with A2+). Filter by level. Tap any word for its translation and add it to your flashcards,
  then answer the comprehension questions.
- **Translate** (⇄ button in the top bar): Spanish ↔ English for words, phrases and texts up to 1,500 characters,
  through MyMemory, a free online service (no key; about 5,000 characters a day per visitor). Listen to the Spanish,
  copy the result, or add short translations to your flashcards. What people type is sent to that service, and the page says so.
  An **Offline dictionary** mode looks words and phrases up in the site's own content instead: course lessons, themes,
  flashcard decks, reading glossaries, call-center terms and every form of the 200 drill verbs ("tuviera" → tener,
  imperfect subjunctive). It ignores missing accents, goes word by word through sentences, links each word to the lesson
  or verb table that teaches it, and is used automatically if the online service can't be reached.
  Lesson vocabulary is collected into `data/course-vocab.js` by `npm run prepare-site` (a test checks it is up to date).
- **Translation practice** (Translate → Practice, `#/translate/practice`, also a tile in the menu): sets of 10 sentences from
  the course lessons (1,790 pairs from grammar examples, word-order exercises and vocabulary examples, collected into
  `data/course-sentences.js` by `npm run prepare-site`). English → Spanish or Spanish → English, typed or with word tiles
  (plus a few extra words). Sentences come from "Lessons I've finished" or a whole unlocked level (A1 and A2 only after the trial).
  Typed answers are checked word by word (`js/lib/translation-practice.js`): accents and English contractions are forgiven,
  a near miss shows the model answer with the differing words highlighted, and "I was right" accepts another good
  translation. Wrong English → Spanish answers go to My mistakes as word-order questions. Each set counts as a quiz for points.
- **Works offline**: on the first visit a service worker (`sw.js`) saves the whole site on the device (about 1.5 MB:
  every page, lesson, reading, verb table and DELE task). After that the site opens and works without internet.
  Online, files still come from the network first, so updates appear straight away. Progress made offline is saved to
  the account when the connection returns. Settings → Offline use shows whether the copy is ready.
  Online translation, signing in and speech recognition still need internet; audio uses voices installed on the device.
  `sw.js` is generated: run `npm run prepare-site` after changing any site file (a test fails if it's out of date).
- **Search pages** (`spanish-verbs/`, `dele-exam/`, `sitemap.xml`, `robots.txt`): plain HTML pages that search engines can
  index, since the app's own pages live after the `#`. One page per drill verb (all 11 tenses, what is irregular, examples
  and phrases from Word of the Day where it has the verb) and per DELE level (tests, timings, pass marks), each linking into
  the app to practise. Built from the site's data by `tools/build-seo-pages.js` in `npm run prepare-site`; a test fails if they
  are out of date. Linked from the app's footer; `SITE` in that file is the address used in the sitemap.
- **Privacy page** (`#/privacy`, linked in the footer and on the sign-in page): what is stored on the device and in
  accounts, who can see it, how to delete it, and every outside service the site uses (a test checks none is left out).
- **Payments**: a 7-day free trial, then ₱99 for 30 days by GCash (`#/pay`, `js/access.js`, `supabase/payments.sql`).
  `GCASH_QR` in `js/config.js` is the QR picture shown there; an admin approves each payment.
  **PayPal** for learners outside the Philippines (`supabase/paypal.sql`, run after `payments.sql`): US$4.99 for 30 days,
  sent to `PAYPAL_EMAIL` (or a `PAYPAL_ME` link); the learner types the PayPal transaction ID and an admin approves it
  like a GCash payment. Devices set to the Philippines time zone see GCash and ₱ first; everyone else sees PayPal and US$.
  **Free forever** (after the trial, `FREE_ROUTES` and `FREE_LIMITS` in `js/lib/access.js`): Progress and streaks,
  the daily challenge, leaderboard, invites, A1 lessons, Word of the Day, Videos, Roadmap, the translator, the DELE
  placement quiz and reminders; with a daily limit: 20 flashcard reviews, A1–A2 stories, present-tense verb drills
  and 1 My mistakes set. Free pages show an upgrade card (`js/ui/upgrade.js`) at the limit.
- **Daily challenge** (`#/challenge`, card on Progress): 5 questions a day, the same for everyone (`js/lib/challenge.js`,
  seeded by the date from Word of the Day words and the verb engine), with a shareable score ("Hablalia #12 🇪🇸 4/5 🟩🟩🟥🟩🟩").
- **Weekly leaderboard** (`#/leaderboard`, card on Progress; `supabase/leaderboard.sql`): learners who join appear under a
  name they choose, ranked by the week's points (`js/lib/points.js`); weeks start on Monday. Admins can remove a name.
- **Invite a friend** (`#/invite`, card on Progress; `supabase/invites.sql`, run after `payments.sql`): links look like
  `/?invite=CODE#/invite`; when a new account (first 14 days) signs in with one, both get 7 free days
  (the inviter for up to 10 friends).
  Set `CONTACT_EMAIL` there too; the privacy page shows it for questions and deletion requests.
- **Call Center Spanish** for bilingual agents, in neutral Latin American Spanish with *usted*:
  - **Phrases**: 72 phrases grouped by call stage (greeting, verification, hold/transfer, troubleshooting, billing, closing…), each with audio.
  - **Role-play**: four scripted calls (billing dispute, internet outage, password reset, angry customer).
    Choose a reply or type your own; each reply is scored for accuracy and politeness, with a model answer.
  - **Listening**: names, phone and account numbers, addresses, dates and amounts read aloud; type what you hear.
  - **Spelling**: names and emails with the Spanish alphabet (be larga, ve corta, arroba, guion bajo…), both ways.
  - **Speaking**: say phrases into the microphone (Chrome and Edge) and see a word-by-word match. Other browsers get a typed fallback.
- **DELE Prep** for the Instituto Cervantes exams:
  - **Overview** of levels A1–C2 with each level's tests, timings and scoring rules (from `data/dele-config.js`),
    and a **placement quiz** to suggest a target level.
  - **Practice** for every level from A1 to C2, with original content in the official task formats:
    - *Reading* and *listening*: auto-scored, numbered through the paper as in the exam. Recordings play twice
      using the device's voices; from B1, speakers come from several Spanish-speaking countries, and the page
      shows when an accent isn't installed and which voice played instead. Transcripts appear after checking.
    - *Writing*: timer, live word counter against the required range, drafts saved as you type, a self-check
      rubric from the DELE criteria, and a sample answer for each prompt.
    - *Speaking*: preparation timer with notes, speaking timer, microphone recording to play back (kept in the tab,
      never uploaded or saved), examiner questions read aloud, and a self-check rubric including fluency and pronunciation.
  - **Mock exam**: all of the level's tests in order against the official times. The clock doesn't pause and survives a reload;
    expired tests are handed in automatically. Score out of 100; each group (reading + writing, listening + speaking)
    needs its minimum (30 of 50 at A1–B2). Writing and speaking scores come from the rubric or are entered by hand.
  - C1 and C2 use their combined formats: C1 tests reading with use of language and listening with use of language;
    C2 combines use of language, reading and listening in one test, then integrated writing and speaking from source texts and audio.
  - Exam figures marked ⚠ in the overview could not be confirmed against the official guides and should be checked on examenes.cervantes.es.
- **Progress dashboard**: daily streak, course level and next lesson, cards reviewed per day, accuracy by tense, DELE scores by test (weakest test highlighted)
  with the latest mock by group, call center scores, and your Leitner boxes.

Audio uses your device's built-in voices (Web Speech API). If no Spanish voice is installed, the Calls page explains how to add one.
Speech recognition sends audio to the browser's speech service (Google or Microsoft) for transcription.

Every text box has accent buttons (á é í ó ú ñ ü ¿ ¡, plus ⇧ for capitals).
Answers typed without accents are accepted but flagged as **almost correct**.

## Run locally

ES modules need to be served over HTTP; opening `index.html` directly from disk won't work.

```sh
npm run serve        # or: node tests/serve.js 8080
# open http://127.0.0.1:8080/
```

## Tests

```sh
npm test             # runs every unit test in Node
```

Or open `http://127.0.0.1:8080/tests/` in a browser. The tests use temporary in-memory storage, so they never touch your progress.

## Accounts (optional)

Learners can sign in with Google so their progress is saved online and follows them to any device;
an admin page (`#/admin`) lists every learner's progress and exports it as CSV. It runs on
[Supabase](https://supabase.com) (free tier) and is off until `js/config.js` has a project URL and key —
without them the site works exactly as before, saving only in the browser.

- `supabase/setup.sql` creates the tables and the row-level security rules: each learner can read and
  change only their own row; accounts listed in `admins` can read everyone's.
- `js/cloud.js` handles sign-in and sync. Changes upload ~1.5 s after they're saved; signing in downloads
  the account's progress (or offers to keep the device's). Signing out clears the browser's copy.
- Speaking recordings are never uploaded.

Setup: create a Supabase project, run `supabase/setup.sql` in its SQL editor, turn on the Google provider
(Authentication → Sign In / Providers) with a Google Cloud OAuth client, add the site's URL under
Authentication → URL Configuration, and put the project URL and anon key in `js/config.js`.
Sign in once, then add yourself as admin with the `insert into public.admins …` line at the end of `setup.sql`.
Then run `supabase/feedback.sql` for feature suggestions.

## Deploy

The site is hosted on Vercel at https://spanish-learning-sigma.vercel.app/, linked to this GitHub repository.
Every push to `main` deploys automatically; Vercel's dashboard shows each deploy.

To set it up again: on vercel.com, **Add New… → Project**, import the repository, set **Framework Preset** to *Other*,
leave the build command and output directory empty, and deploy.

It also works on GitHub Pages: in the repository, **Settings → Pages**, *Deploy from a branch*, `main` / `(root)`.

Progress is stored per web address, so each address (Vercel, GitHub Pages, localhost) keeps its own data.

Routing uses the URL hash (`#/verbs`), so no 404 workarounds are needed.

## Your data

Progress is stored per browser and per device. Use **Settings → Export backup** to save it, and **Import backup** to restore it on another device.
Clearing your browser's site data deletes your progress.

## Project layout

```
index.html            app shell
css/                  theme tokens (light/dark) and components
js/app.js             hash router
js/store.js           cards, settings and activity log (localStorage)
js/lib/               pure logic: answer checking, Leitner, conjugation, stats, quizzes,
                      Spanish numbers, politeness, listening/spelling/speaking checks
js/ui/                DOM helpers, accent bar, theme, speech (TTS + recognition)
js/features/          one module per page; js/features/calls/ holds the Call Center tabs,
                      js/features/dele/ the DELE overview, practice runners and mock exam,
                      js/features/course.js the course pages
content/              course: curriculum.json index and one JSON file per lesson (a1/, a2/)
data/                 decks, verbs, themes, readings, call-center phrases and role-plays
data/dele-config.js   official DELE structure per level (timings, tasks, points, pass marks) in one place
data/dele/            DELE practice content per level (reading, listening, writing, speaking)
tests/                unit tests (Node and browser) and a tiny static server
```
