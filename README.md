# ¡Hablemos! — Spanish practice, A2 → B2

A static Spanish learning site: plain HTML, CSS and JavaScript, with no build step and no backend.
Everything you do is saved in your browser's `localStorage`.

## Features

- **Flashcards** with Leitner spaced repetition (5 boxes: 1, 2, 4, 8 and 16 days).
  Flip or type mode, ES→EN / EN→ES / mixed. Add, edit and delete your own cards.
  Comes with a starter deck of 100 A2–B1 words. New cards are limited per day (20 by default; change it in Settings).
- **Verb drills** in the present, preterite, imperfect, future, conditional and present subjunctive,
  across 50 regular, stem-changing and irregular verbs. Includes full conjugation tables.
- **Vocabulary by theme**: travel, work, food, emotions and daily routine, each with a 10-question quiz.
- **Reading**: six graded passages (A2, A2+, B1). Tap any word for its translation and add it to your flashcards,
  then answer the comprehension questions.
- **Progress dashboard**: daily streak, cards reviewed per day, accuracy by tense, and your Leitner boxes.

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
js/lib/               pure logic: answer checking, Leitner, conjugation, stats, quizzes
js/ui/                DOM helpers, accent bar, theme
js/features/          one module per page
data/                 starter deck, verbs, themes, readings, glossaries
tests/                unit tests (Node and browser) and a tiny static server
```
