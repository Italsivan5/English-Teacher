# 🦉 המורה לאנגלית שלי | My English Teacher

A bilingual (Hebrew/English) Progressive Web App for teaching kids English through vocabulary, grammar, and conversation practice — structured across 5 CEFR levels (A1–C1).

## Features

- **Vocabulary** — 3000 words total (600 per CEFR level × 5 levels), organized into 31 thematic units per level. Flashcard and fill-in-the-blank activities with auto-generated example sentences, text-to-speech, and streak-based word mastery tracking.
- **Grammar** — Topic-based lessons and exercises across all 5 levels.
- **Conversation** — Guided dialogues with speech recognition (Web Speech API), falling back to typed answers when unsupported.
- **Multiple child profiles** — Each profile tracks its own progress (word mastery, grammar scores, dialogue completion, stars) in `localStorage`.
- **Bilingual UI** — Hebrew (default, RTL) / English toggle.
- **PWA** — Installable, works offline via a service worker.

## Project Structure

```
index.html              Home page: profile creation/selection, dashboard
pages/
  vocabulary.html        Vocabulary phase UI
  grammar.html           Grammar phase UI
  conversation.html       Conversation phase UI
js/
  app.js                 Shared: profiles, progress, TTS, speech recognition, i18n, header
  home.js                 Home page logic
  vocabulary.js           Vocabulary phase logic
  grammar.js              Grammar phase logic
  conversation.js         Conversation phase logic
data/
  vocabulary.json         5 levels × 31 units × ~20 words = 3000 words
  grammar.json            Grammar topics per level
  conversation.json       Conversation dialogues per level
css/style.css            App styling
manifest.json            PWA manifest
service-worker.js        Offline caching
icons/                   App icons (SVG)
```

## Running Locally

The app is a static site with no build step, but must be served over HTTP (not opened via `file://`) since it uses `fetch()` to load JSON data.

```powershell
cd "English teacher"
python -m http.server 8080
```

Then open [http://localhost:8080](http://localhost:8080) in your browser.

## Data Format

Vocabulary words use the schema:

```json
{ "en": "scarf", "he": "צעיף", "pos": "noun", "emoji": "🧣", "example": "I wear a scarf.", "exampleHe": "אני לובש/ת צעיף." }
```

`emoji`, `example`, and `exampleHe` are optional — if omitted, they're auto-generated at runtime based on the word's `pos` (part of speech) via a helper in `js/vocabulary.js`.

## Notes

- Icons are SVG only; packaging as a native `.apk` would require a wrapper (e.g. Bubblewrap or Capacitor), not yet implemented.
- Built with ❤️ for the author's own children.
