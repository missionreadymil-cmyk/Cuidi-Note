# Phase 1 design and implementation audit

Reviewed the original main revision 6801fd36d651a87090279401e139c1d47b2b4f1b. Scope: the complete static app, its user-facing flows, local data handling, report/export code and README. No backend, authentication, or hosted environment was added.

## Findings addressed

| Finding | Revision |
|---|---|
| Header was horizontal scrolling on mobile; no clear dark-mode control or logo. | Original Cuidi Note artwork, sage/cream/terracotta theme, five-tab mobile bottom bar, desktop sidebar, accessible language and theme controls, and settings access. |
| Initial load automatically seeded health examples. | New workspaces start empty; sample data is opt-in and marked clearly. Clear sample requires confirmation. Existing sample state is not silently deleted. |
| Medication card exposed multiple secondary actions at the same hierarchy. | Clear primary dose actions, secondary refill controls, expandable calendar options; searchable medicine list and optional details grouped in the form. |
| Undo at low stock could inflate stock. | New records store the actual deducted amount in stockDelta, which undo restores. Old dose records retain legacy behavior because their actual decrement cannot be reconstructed. |
| Refill reminders were hard-coded. | Per-medication threshold (1–90 days), default seven, with neutral wording. As-needed medicine days remaining is not inferred. |
| Check-up template creation saved before the form was submitted. | New records persist only on successful submit. Custom check-up added. End-of-month recurrence clamps rather than jumping to the following month. |
| Some draft inputs disappeared during selection changes. | Preserve custom-symptom and question text across renders, along with notes; restore focus to matching controls. |
| Destructive record actions lacked confirmation. | Confirm log, medication, check-up, question deletion; confirm stopping, clearing sample, and replacing records with backup. |
| Backup parsing checked only two arrays and could replace valid records with malformed ones. | Validate the record structure, dates, photos and numeric fields first; corrupt existing storage is not automatically overwritten. Raw original data export is offered for recovery. |
| Calendar event links included personal title and notes directly in a third-party URL; timed ICS events were floating local times. | Explicit calendar choice; generic Google event, local ICS with escaped CR/LF, UTF-8 line folding and UTC date/time for timed events. |
| PDF and font resources loaded from third-party CDNs; privacy copy overstated guarantees. | Use local assets/system fonts and native print/save PDF, no CDN script, no automatic external application requests. Explain local storage limitations and plaintext exports. |
| Summary adherence denominator could continue past stop date. | Limit estimates by stop date and date range, present recorded counts and qualify estimates. Show stopped medicines and inventory in the on-screen summary; move visit questions earlier. |
| Some touch controls and labels were cramped. | Larger target sizes, 5-column severity scale on phones, focus indicator, labeled groups/inputs, accessible navigation. |

## Verification performed

- Eight Node smoke tests pass covering both languages and the six views, clean first launch, persistent theme preferences, low and zero stock undo, PRN, refill threshold, medication and journal submission, questions and printable report creation, check-up cancellation and submit, end-of-month dates, calendar escaping and folding, backup schema validation, corrupt data preservation, stopped medication estimates, translation key parity, and external-resource checks.
- JavaScript checked through the same executable source used by the app.
- The test harness simulates a minimal DOM. It does not validate actual browser layout or native integrations.
- Local Chromium executable was unavailable; real-browser visual and accessibility QA remains outstanding.

## Before production release

- Test iPhone Safari, Android Chrome, desktop Chrome/Firefox/Safari at narrow and wide viewports in both languages/light/dark; verify safe areas, enlarged text, keyboard focus order, screen reader announcements and no clipped content.
- Import generated .ics into Apple Calendar and Outlook; verify timezone behavior and alerts. Open Google Calendar and check generic reminder fields. Repeated file imports may produce duplicate calendar events.
- Test the browser PDF workflow for long reports, unicode notes, print pagination and mobile save/share behavior. Verify backup and restore on real mobile browsers and file photo flows.
- Test local storage quota exhaustion, disabled storage, concurrent tabs, shared-device access, back/forward navigation, daylight saving transitions, low-stock and schedule changes. No cross-tab locking or automatic synchronization is implemented.
- Historical frequency/dose changes, stop/restart episodes, and legacy undo deltas are not fully reconstructable from the existing data model; ensure future schema changes maintain history.
- Conduct an independent security/privacy assessment before handling real health records at scale. Browser-local data is unencrypted and a backup can contain sensitive information. No formal regulatory compliance or accessibility certification is claimed.
- No installable PWA or background push reminders are included in this static MVP.
