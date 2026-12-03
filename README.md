# ¡Hablemos! — Spanish practice, A2 → B2

A static Spanish learning site: plain HTML, CSS and JavaScript, with no build step and no backend.
Everything you do is saved in your browser's `localStorage`.

## Features

- **Flashcards** with Leitner spaced repetition (5 boxes: 1, 2, 4, 8 and 16 days).
  Flip or type mode, ES→EN / EN→ES / mixed. Add, edit and delete your own cards.
  Two decks: a General starter deck of 100 A2–B1 words, and a Call center deck of 62 terms. Review one deck or both.
  New cards are limited per day for each deck (20 by default; change it in Settings).
- **Verb drills** in the present, preterite, imperfect, future, conditional and present subjunctive,
  across 50 regular, stem-changing and irregular verbs. Includes full conjugation tables.
- **Vocabulary by theme**: travel, work, food, emotions and daily routine, each with a 10-question quiz.
- **Reading**: six graded passages (A2, A2+, B1). Tap any word for its translation and add it to your flashcards,
  then answer the comprehension questions.
- **Call Center Spanish** for bilingual agents, in neutral Latin American Spanish with *usted*:
  - **Phrases**: 72 phrases grouped by call stage (greeting, verification, hold/transfer, troubleshooting, billing, closing…), each with audio.
  - **Role-play**: four scripted calls (billing dispute, internet outage, password reset, angry customer).
    Choose a reply or type your own; each reply is scored for accuracy and politeness, with a model answer.
  - **Listening**: names, phone and account numbers, addresses, dates and amounts read aloud; type what you hear.
  - **Spelling**: names and emails with the Spanish alphabet (be larga, ve corta, arroba, guion bajo…), both ways.
  - **Speaking**: say phrases into the microphone (Chrome and Edge) and see a word-by-word match. Other browsers get a typed fallback.
- **Progress dashboard**: daily streak, cards reviewed per day, accuracy by tense, call center scores, and your Leitner boxes.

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

## Deploy to GitHub Pages

1. Push this folder to a GitHub repository.
2. Go to **Settings → Pages**, set **Source** to *Deploy from a branch*, and choose `main` / `(root)`.
3. The site is published at `https://<user>.github.io/<repo>/`.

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
js/features/          one module per page; js/features/calls/ holds the Call Center tabs
data/                 decks, verbs, themes, readings, call-center phrases and role-plays
tests/                unit tests (Node and browser) and a tiny static server
```
