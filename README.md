# Fybro

An open-source, privacy-first app that helps a person with fibromyalgia track their symptoms each day and share a summary with their doctor.

> **Status:** early design. No app code yet; this repository holds the design decisions.

## Principles

- **Your data stays on your phone.** No account, no server, works offline.
- **Fast to use on a bad day.** Logging a day takes under 30 seconds, with large touch targets.
- **Accessible.** Large fonts, TalkBack labels, dark mode, and ratings shown as numbers, never by colour alone.

## Planned features (MVP)

- A daily Check-in: six Symptoms rated 0–10, Flare flag, Pain Areas, Sleep Hours, Activities and a note.
- History calendar and trend charts.
- A PDF report for your doctor.
- Backup file (export/import) and CSV export.
- An optional daily reminder.

First release: **Android**, published on F-Droid and Google Play.

## Docs

- [Glossary](GLOSSARY.md): the terms used across the project
- [MVP decisions](docs/mvp-decisions.md)
- [Tech stack](docs/tech-stack.md): Expo (React Native) + TypeScript, on-device SQLite
- [Architecture decision records](docs/adr/)

## License

[GPL-3.0](LICENSE)
