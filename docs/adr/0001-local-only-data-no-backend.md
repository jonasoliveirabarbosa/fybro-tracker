# Local-only data, no backend

All health data lives in an on-device SQLite database, and v1 has no server, account or cloud sync. Fibromyalgia symptom data is sensitive health information. Keeping it on the phone removes hosting costs and GDPR/LGPD processor duties, and means a data breach on our side is impossible. Data leaves the device only when the user exports it themselves (CSV/PDF).

## Considered Options

- **Hosted backend with accounts**: rejected. Running it costs money, and it creates legal and security duties for a volunteer open-source project.
- **End-to-end encrypted sync**: deferred, not rejected. It can be added later without changing the on-device data model.

## Consequences

- If the user loses or wipes the phone without an export, the data is gone. The MVP therefore has a manual export/import backup file.
- **Exception:** Android's built-in system backup is allowed, so data can reach the user's own Google account, encrypted with their screen lock. Fybro itself never uploads anything. It is allowed because it is opt-in at the OS level and protects users who never make manual backups. Do not "fix" this by setting `allowBackup=false` without a new decision.
