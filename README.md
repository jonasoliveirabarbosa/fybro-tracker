# Fybro

An open-source, privacy-first app that helps a person with fibromyalgia track their symptoms each day and share a summary with their doctor.

> **Status:** early development. The foundation is in place, but you can't record a Check-in yet.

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

## Development

You need Node.js 22.16 or later, JDK 21 and the Android SDK.

```bash
npm ci
npm run android   # build and run on a connected phone or emulator
npm run check     # lint, format check, typecheck and tests
npm run format    # fix the formatting
maestro test .maestro   # full-app test on a connected phone or emulator
```

After changing `src/db/schema.ts`, run `npm run db:generate` and commit the new migration. Never edit a migration that has been released.

## Docs

- [Glossary](GLOSSARY.md): the terms used across the project
- [MVP decisions](docs/mvp-decisions.md)
- [Tech stack](docs/tech-stack.md): Expo (React Native) + TypeScript, on-device SQLite
- [Architecture decision records](docs/adr/)

## License

[GPL-3.0](LICENSE)
