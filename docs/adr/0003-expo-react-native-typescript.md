# Expo (React Native) with TypeScript

The app is built with Expo (React Native) and TypeScript. A single codebase can reach Android now and iOS/web later, and TypeScript has the largest pool of potential open-source contributors. Builds run locally or in CI, not on the EAS cloud service, so F-Droid can reproduce them.

## Considered Options

- **PWA**: rejected. On iOS, local notifications are weak and stored data can be evicted, which is unacceptable for long-term symptom history.
- **Flutter / native Kotlin**: rejected. Fewer likely contributors, and Kotlin locks us to Android.

## Consequences

- No dependency may pull in Google/Firebase services, or F-Droid will reject the app. Check this for every native module, including notifications.
