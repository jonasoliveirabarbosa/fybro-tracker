# No database encryption in the MVP

The on-device SQLite database is not encrypted, and the MVP has no app lock. We rely on Android's per-app sandbox and full-device encryption instead. SQLCipher would add key management, where a lost or corrupted key means all health history is lost for good, and that risk is worse than the threat it covers for a single-user, offline app.

## Considered Options

- **SQLCipher via expo-sqlite**: deferred. It can be added later with a one-time migration, if real threat reports justify it.
- **PIN/fingerprint app lock**: planned for v2. It protects against someone else using an unlocked phone, which is the more realistic threat.
