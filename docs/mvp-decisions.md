# MVP decisions (from the design grilling)

Terms are defined in [GLOSSARY.md](../GLOSSARY.md). Hard-to-reverse choices are in [adr/](adr/).

## Audience
- Primary: one **User** tracking themselves. Secondary: a report for their **Doctor**. Research use comes later.
- The project owner is the first real User (dogfooding).

## Data model
- Ratings are stored one row per Rating: a `symptoms` table (starting with the 6 built-in Symptoms) and a `ratings` table (one row per Check-in and Symptom). An unrated Symptom has no row. Custom Symptoms in v2 are new `symptoms` rows, with no change to the database structure.
- All row IDs are UUIDs, so merging Backups or adding sync stays possible later. The 6 built-in Symptoms have the same IDs on every phone.
- Each Symptom stores which way its Ratings run. For sleep quality and mood, 10 is the best. For pain, fatigue, fibro fog and stiffness, 10 is the worst. Charts and the Report say which way is better.
- `created_at` and `updated_at` are stored in UTC together with the phone's offset from UTC, so the Report knows the local day of recording even after the User travels.
- If the database can't be opened or upgraded, the app says the data has not been deleted and offers to try again. It never resets anything. A failed upgrade leaves the data as it was.

## Check-in
- A calendar day can have several Check-ins. Each can be edited, including for any past day. Opening a day that already has some shows them and offers to add another.
- A Check-in is keyed by its local calendar date (`YYYY-MM-DD`), with no timezone conversion.
- A Check-in started before 04:00 defaults to the previous day.
- Each Check-in silently stores when it was first saved (`created_at`) and last edited (`updated_at`), for an honest report.
- Six fixed Symptoms, each rated 0–10 with tap buttons, not sliders. Custom Symptoms: v2.
- Optional Pain Areas (the 19 WPI regions, as a checklist; a drawn body map comes later).
- Flare is a flag the User sets.
- Optional Sleep Hours, in half-hour steps from 0 to 16, once per day.
- Optional free-text note.

## Days with several Check-ins
Everything calculated per day (calendar, charts, Report) uses one result for the day, so every day weighs the same however many Check-ins it has:
- **Ratings:** the average of the day's Ratings for that Symptom, ignoring blanks. The day view also shows the lowest and highest.
- **Flare:** a Flare day if any of its Check-ins is a Flare.
- **Pain Areas:** marked for the day if marked in any of its Check-ins.
- **Activity minutes:** added up.
- **When recorded:** judged by the day's first saved Check-in.
- An average over several days is the average of the days' results, not of all their Check-ins.

## Unfinished Check-ins
- If the User leaves a Check-in without saving, what they entered is kept as a draft for that date and loaded when they open that date again.
- On later days, the app shows a warning about the unfinished Check-in, with a link that opens it and an option to clear it.
- A draft is not a Check-in: it does not count in History or the Report, and it does not stop the Reminders.

## Partial Check-ins
- A Check-in can be saved with only some Symptoms rated.
- An unrated Symptom is blank, never 0. Charts, averages and the report ignore blanks.

## Activities
- Kinds: Exercise and Work. A Check-in can have several Activities.
- Each Activity has a Duration (minutes) and an Intensity (0–10, how hard it felt).
- Exercise has an Exercise Type, picked from the User's saved list. Work has no subtypes.
- Exercise Type names are unique regardless of upper or lower case ("Walking" and "walking" are the same type).
- Adding one takes four steps:
  1. Pick a kind.
  2. Pick an Exercise Type, or type a new one (Exercise only).
  3. Pick a Duration from quick buttons (10/20/30/45/60/90) or enter a custom value.
  4. Tap an Intensity from 0 to 10.
- Deleting a used Exercise Type **archives** it: it leaves the picker, but past Activities and reports keep it. Renaming a type applies everywhere.

## Reminders
- One optional daily Reminder at a time the User picks (default 20:00).
- It is insistent, like MyTherapy: if there is no Check-in yet, it repeats **every 10 minutes, up to 6 more times** (20:00 → 21:00), then stops for the day.
- Notification buttons: **Check in now**, **Snooze 30 min**, **Not today**.
- Snooze pushes the next repeat 30 minutes later, and the 10-minute repeats then continue. Nothing fires later than **Reminder time + 90 min** (21:30 with the default).
- It stops as soon as the first Check-in for today is saved.
- Reminders continue day after day without the app being opened, for up to 14 days (the day it was last opened counts as the first). After that they pause until the User opens the app again.
- Opening the notification or the app does not stop it: the notification stays and the repeats continue until the Check-in is saved, or the User picks Snooze or Not today.
- If the phone is locked or its screen is off, each repeat turns the screen on and shows a full-screen Reminder over the lock screen, with the same three buttons. It never shows health data, and **Check in now** asks to unlock first. If Android withholds the full-screen permission, only the notification appears.
- Each repeat plays the normal notification sound once, with no looping alarm sound.
- It uses Android's normal (inexact) scheduling, so it may be a few minutes late, and it never asks for the exact-alarm permission.
- **Not today** silences the rest of today's Reminders and records nothing. The day stays empty and can be backfilled.

## Screens
- Bottom tabs: **Today**, **History**, **Report**. Settings sits behind a gear icon.
- **Today**: shows "Check in" if today has no Check-in yet, otherwise today's summary, with Edit and a way to add another.
- **Check-in**: one scrolling screen, in this order: Symptoms → Flare → Pain Areas → Sleep → Activities → Note, with one Save button.
- **History**:
  - A month calendar with Flare days marked and each day coloured by its pain Rating.
  - A trend chart for one Symptom at a time (7 / 30 / 90 days), with total Activity minutes shown underneath.
- **Report** (PDF for the Doctor, over a date range the User picks):
  - Average and trend of each Symptom.
  - Number of Flare days.
  - Most frequent Pain Areas.
  - Average Sleep Hours.
  - Weekly Exercise and Work minutes, with Exercise broken down by Exercise Type.
  - Days with a Check-in versus days without, so gaps are visible.
  - Notes are left out unless the User ticks a box to include them.
  - One line on when days were recorded, for example "21 of 30 days recorded the same day, 6 backfilled within 3 days, 3 later" (from `created_at`).
  - Dates follow the phone's date format. The text is in English at launch, through i18next.

## Data safety and exports
- **Backup**: export all data to one file in a location the User picks, and import it back.
  - The file is plain JSON with a `formatVersion` field from day one. Password encryption may come later in a new format version, and old files must still import.
  - When saving a Backup, the app warns that the file contains health data and is only as safe as the place it is saved.
  - Importing **replaces all data**. Before anything is deleted, the app automatically saves a Backup of the current data and asks the User to confirm ("This replaces all your data").
- **Spreadsheet Export**: a CSV with one row per Check-in, for the User's own analysis. It cannot be imported back.
- Android's built-in backup to Google is allowed (see ADR 0001).
- No database encryption and no app lock in the MVP (see ADR 0004). An optional PIN/fingerprint lock comes in v2.

## Accessibility (required for the MVP)
- Touch targets of at least 48dp.
- Works with the system's large font sizes.
- Every control has a TalkBack label.
- Dark mode.
- Ratings are always shown as numbers, never by colour alone.

## Look
- Built with Expo UI (Material 3). Screens use the components in `src/components/ui`, never Expo UI directly.
- Calm teal, made from one base color (`#1F6660`), on off-white or dark grey rather than pure white or black. It follows the phone's light or dark setting.

## Language
- The app shows "you"; code and docs say **User**.
- English only at launch. Every UI string goes through i18next from day one.

## Signing
- Builds use the debug key until the work to publish on F-Droid or Google Play starts. The permanent key is created then, and never committed.
- Android won't install an update signed with a different key. Moving to the permanent key means saving a Backup, uninstalling the app, installing the new build and importing the Backup.

## Definition of done (before any store release)
- The owner has used it for 14 days in a row, including backfilling missed days.
- One Doctor report has been exported, and a backup has been restored on a fresh install.
- The build contains no Google or Firebase libraries.
- Only then: publish to F-Droid and Google Play.
