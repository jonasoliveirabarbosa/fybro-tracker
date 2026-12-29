# Fybro – Tech Stack Decisions

Decided: 2026-11-30

## Scope
- Open-source fibromyalgia symptom tracker.
- First release: **Android only**. iOS and web may come later from the same codebase.
- License: **GPL-3.0**.

## Principles
- Privacy first: data stays on the device, with no account and no server in v1.
- Works offline.
- Logging a day takes under 30 seconds (flares and fibro fog), with large touch targets and accessible design.

## Stack
| Layer | Choice |
|---|---|
| App framework | Expo (React Native) + TypeScript |
| UI | Expo UI (`@expo/ui`, Jetpack Compose with Material 3), wrapped in `src/components/ui` |
| Storage | On-device SQLite (`expo-sqlite`) + Drizzle ORM; SQLCipher encryption optional |
| Backend | None in v1; optional end-to-end encrypted sync later |
| Charts | `victory-native` |
| Outputs | PDF Report (for the Doctor), Backup file (export/import), Spreadsheet Export (CSV) |
| Reminders | Local notifications only, with no Google/Firebase push |
| i18n | `i18next`; launch in English only, but every UI string goes through i18next from the first screen so adding a language means adding one file |
| Code checks | ESLint (Expo's rules) + Prettier, TypeScript in strict mode |
| Tests | Jest + React Native Testing Library; Maestro for full-app (E2E) tests. Jest can't see what Expo UI draws, so Maestro and TalkBack checks on a phone cover that |
| CI | GitHub Actions |
| Distribution | F-Droid + Google Play |

## Open checks
- F-Droid: verify that no proprietary dependencies, such as Firebase via a notification library, end up in the build. Pick the reminder library accordingly.
  - `expo-notifications`: local notifications don't need a push server, but its Android build may still bundle Firebase. Check the Gradle dependency tree once the project exists.
  - Notifee has been archived; don't use it. Community forks exist and are unvetted.
- Android 14+ denies the exact-alarm permission (`SCHEDULE_EXACT_ALARM`) by default, and the auto-granted `USE_EXACT_ALARM` is meant for calendar and alarm-clock apps. Plan for inexact timing unless the User grants exact alarms.
- Build locally or in CI, not with the EAS cloud service, so builds can be reproduced.
