# Cuidi Note

A calm, bilingual (English / Español) health companion that runs entirely in the browser. Phase 1 MVP.

## Features

- **Today:** one-tap check-offs for daily, weekly and as-needed (PRN) medications; pill inventory counts down as doses are logged, with tiered refill alerts (7 days: request refill, 3 days: pick up).
- **Medicines:** a clear list of everything you take, so nobody has to remember names: what each one is for, strength, how often, instructions, what the pill looks like, an optional photo, prescriber, start date, pharmacy and Rx number. Name suggestions as you type, a larger-text mode to show at the pharmacy, copy-as-text, and a "stopped" history with the date and reason. The current and stopped lists are included in the doctor visit report.
- **Journal:** quick symptom log with a 1–10 severity scale, mood, symptom chips (plus custom ones), context tags (sleep, stress, weather…) and an optional note.
- **Check-ups:** templates for physical, bloodwork, dental, vision, mental health and specialist visits, with a gentle nudge 30 days before each one is due, snooze, and before/after visit notes.
- **Calendar sync:** `.ics` export (Apple Calendar, Outlook, Android) with a 1-day alert, plus Google Calendar template links. No API keys or OAuth.
- **Doctor visit summary:** 30/60/90-day report covering symptom frequency, a severity chart, medication adherence and a "Questions to ask" checklist. Downloads as a PDF in English or Spanish, or copies as text.
- **Privacy & data:** local-first storage (`localStorage`). Nothing is sent to a server. JSON backup and restore, plus erase-all.
- **Anti-shame design:** no streaks or red badges, and supportive wording throughout.

## Run it

It's a single static file with no build step.

- **Locally:** open `index.html` in a browser.
- **GitHub Pages:** Settings → Pages → Deploy from branch → `main` / root. It also works on Netlify or Vercel as a static site.

Loads Nunito from Google Fonts and jsPDF 2.5.1 from cdnjs (only when a PDF is requested).

## Data model (localStorage key `cuidi-note-v1`)

`meds`, `doses`, `logs`, `checkups`, `questions`, `custom` (custom symptoms), plus `lang`, `rlang` (report language) and `range`.

## Roadmap

- **Phase 2:** Care Circles (Full, Accountability Buddy, Emergency View) with end-to-end encrypted sync (Supabase or Firebase free tier); shared family calendar.
- **Phase 3:** voice-note summarization, trend spotting, Apple Health and Google Fit.
- Next refactor: move EN/ES strings into `en.json` / `es.json`, then port to React + Tailwind as a PWA.

*Cuidi Note is a personal tracking tool, not medical advice.*
