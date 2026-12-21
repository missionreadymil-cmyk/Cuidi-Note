# Cuidi Note

A calm, bilingual (English / Español) personal care notebook. Phase 1 MVP.

## Features

- **Today:** Log or undo scheduled daily/weekly and as-needed doses, see recorded inventory and adjustable refill reminders, and see upcoming check-ups. Refill estimates are based on recorded inventory, not medical instructions.
- **Medicines:** Search by name, strength or purpose, keep a current and stopped medicine list, add instructions, prescriber, prescription number, pharmacy, pill appearance and optional compressed photo, and copy or show the list with larger text.
- **Journal:** Quick symptom and mood log, 1–10 severity, context tags, custom symptoms and notes. Draft notes survive selection changes while the page is open.
- **Check-ups:** Choose a preventive care template or a custom check-up, record due dates, appointments and notes, mark visits complete, and snooze.
- **Calendar exports:** Download an iCalendar file with the title and details, or explicitly open Google Calendar with a generic reminder containing the date/time. Neither option is continuous synchronization; appointments default to one hour for timed exports.
- **Doctor visit summary:** 30/60/90-day report, symptom counts, severity chart, logged-dose estimates, current and stopped medicines, inventory, mood/context, and a question checklist. Export by browser **Print / Save as PDF** or copy as text in English or Spanish.
- **Privacy & data:** Local browser storage, readable JSON backup/validated restore, and confirmed erase. New workspaces start empty; fictional sample data is opt-in.
- **Accessibility:** Mobile bottom navigation, desktop side navigation, scalable severity controls, focus indicators, keyboard skip link, language switch and system/light/dark display themes.

## Run it

No build, external fonts, CDN scripts, account, analytics, or backend is required.

- Open index.html from a checked-out copy of the repository, keeping the assets directory beside it. For consistent browser storage on a stable origin, prefer a static web server:
  - python3 -m http.server 8000
  - Open http://localhost:8000
- GitHub Pages: Settings → Pages → Deploy from branch → main / root.

## Data and privacy

The existing localStorage key cuidi-note-v1 is retained. The record model still uses meds, doses, logs, checkups, questions, custom, lang, rlang and range; theme, refillDays and stockDelta are additive. Old records without refillDays use seven days. Old dose logs without stockDelta retain the original undo behavior because the original deducted amount is not known.

Browser-local storage is **not encrypted by Cuidi Note** and is not a guaranteed backup. Anyone with access to the browser profile may be able to read it. Data can be lost if browser storage is cleared, disabled, or full. Do not share backups or calendar files without checking their contents. The user initiates any Google Calendar interaction, which uses a generic event title rather than medicine names, doctor names or notes.

This is not an emergency alert system, medication administration record, clinical decision support tool, or medical advice. Follow clinician or pharmacist directions. Logged-dose estimates use the current schedule and known start/stop dates; they are not proof of adherence.

## Development and checks

- node --test tests/smoke.cjs — dependency-free logic tests using a minimal simulated DOM.
- See AUDIT.md for findings, architectural choices, and the pre-release real-browser checklist.

## Roadmap

- Phase 2: Care Circles with explicitly designed identity, authorization, encryption and consent; family calendar sharing.
- Phase 3: Voice-note summarization, trend spotting, and optional health integrations only after a separate privacy/security review.
- Future refactor: extract translations and state modules, then evaluate a proper installable offline PWA.
