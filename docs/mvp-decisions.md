# MVP decisions (from the design grilling)

Terms are defined in [GLOSSARY.md](../GLOSSARY.md). Hard-to-reverse choices are in [adr/](adr/).

## Audience
- Primary: one **User** tracking themselves. Secondary: a report for their **Doctor**. Research use comes later.
- The project owner is the first real User (dogfooding).

## Check-in
- One Check-in per calendar day. It can be edited, including for any past day.
- A Check-in started before 04:00 defaults to the previous day.
- Each Check-in silently stores the time it was actually written (for an honest report).
- Six fixed Symptoms, each rated 0–10 with tap buttons, not sliders. Custom Symptoms: v2.
- Optional Pain Areas (the 19 WPI regions, as a checklist; a drawn body map comes later).
- Flare is a flag the User sets.
- Optional Sleep Hours.
- Optional free-text note.

## Partial Check-ins
- A Check-in can be saved with only some Symptoms rated.
- An unrated Symptom is blank, never 0. Charts, averages and the report ignore blanks.

## Activities
- Kinds: Exercise and Work. A Check-in can have several Activities.
- Each Activity has a Duration (minutes) and an Intensity (0–10, how hard it felt).
- Exercise has an Exercise Type, picked from the User's saved list. Work has no subtypes.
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
- It stops as soon as a Check-in for today is saved.
- Each repeat plays the normal notification sound once, with no looping alarm sound.
- It uses Android's normal (inexact) scheduling, so it may be a few minutes late, and it never asks for the exact-alarm permission.
- **Not today** silences the rest of today's Reminders and records nothing. The day stays empty and can be backfilled.

## Screens
- Bottom tabs: **Today**, **History**, **Report**. Settings sits behind a gear icon.
- **Today**: shows "Check in" if today has no Check-in yet, otherwise today's summary with Edit.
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

## Data safety and exports
- **Backup**: export all data to one file in a location the User picks, and import it back.
- **Spreadsheet Export**: a CSV with one row per day, for the User's own analysis. It cannot be imported back.
- Android's built-in backup to Google is allowed (see ADR 0001).
- No database encryption and no app lock in the MVP (see ADR 0004). An optional PIN/fingerprint lock comes in v2.

## Accessibility (required for the MVP)
- Touch targets of at least 48dp.
- Works with the system's large font sizes.
- Every control has a TalkBack label.
- Dark mode.
- Ratings are always shown as numbers, never by colour alone.

## Language
- The app shows "you"; code and docs say **User**.
- English only at launch. Every UI string goes through i18next from day one.

## Definition of done (before any store release)
- The owner has used it for 14 days in a row, including backfilling missed days.
- One Doctor report has been exported, and a backup has been restored on a fresh install.
- The build contains no Google or Firebase libraries.
- Only then: publish to F-Droid and Google Play.
