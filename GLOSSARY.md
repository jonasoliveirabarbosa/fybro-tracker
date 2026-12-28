# Fybro

An open-source app that helps a person with fibromyalgia track their own symptoms each day and share a summary with their doctor.

## Language

### Tracking

**Check-in**:
The single record of how one calendar day went for the **User**. There is at most one per day, and it can be created or edited for any past day.
_Avoid_: Entry, log, diary, journal

**Symptom**:
One of the six fixed things rated in every **Check-in**: pain, fatigue, sleep quality, fibro fog, stiffness, mood.
_Avoid_: Metric, indicator

**Rating**:
A whole number from 0 to 10 that the **User** gives a **Symptom** in a **Check-in**. For sleep quality and mood, 10 is the best; for the other four, 10 is the worst. A **Symptom** left unrated has no Rating, which is not the same as 0.
_Avoid_: Score, level, value

**Pain Area**:
One of the 19 body regions of the Widespread Pain Index that the **User** can mark as painful in a **Check-in**.
_Avoid_: Tender point, body part, location

**Flare**:
A **Check-in** that the **User** marks as a day when their symptoms flared up. Fybro never decides this on its own.
_Avoid_: Crisis, episode, attack, bad day

**Sleep Hours**:
How many hours the **User** slept before the day of a **Check-in**. Optional, and separate from the sleep quality **Symptom**.
_Avoid_: Sleep time, sleep duration

### Activities

**Activity**:
Something that took energy during the day of a **Check-in**, recorded with a **Duration** and an **Intensity**. It is either an **Exercise** or **Work**, and a **Check-in** can have several.
_Avoid_: Event, task, effort

**Exercise**:
An **Activity** of physical exercise, identified by an **Exercise Type**.
_Avoid_: Workout, training, session

**Exercise Type**:
A named kind of **Exercise** that the **User** saved for reuse, such as "walking" or "pool therapy".
_Avoid_: Exercise name, category

**Work**:
An **Activity** spent on any energy-draining obligation, paid or unpaid, such as a job, housework, caregiving or study.
_Avoid_: Job, chores, labour

**Duration**:
How long an **Activity** lasted, in whole minutes.
_Avoid_: Time, length

**Intensity**:
How hard an **Activity** felt to the **User**, as a whole number from 0 to 10. It measures what the **User** felt, not objective effort.
_Avoid_: Effort, exertion, difficulty

### Reminders

**Reminder**:
The daily notification that prompts the **User** to do today's **Check-in**, at a time they choose (default 20:00). It keeps repeating until the **Check-in** is done or the **User** stops it.
_Avoid_: Alarm, alert, nudge

### Outputs

**Report**:
A PDF that summarises the **User**'s **Check-ins** over a chosen date range, made for their **Doctor**.
_Avoid_: Summary, export, printout

**Backup**:
A file holding all of the **User**'s data, which can be imported to restore it on any phone.
_Avoid_: Export, archive, snapshot

**Spreadsheet Export**:
A CSV file with one row per **Check-in**, for the **User**'s own analysis. It cannot be imported back.
_Avoid_: CSV, data dump

### People

**User**:
The person with fibromyalgia who uses Fybro to track themselves.
_Avoid_: Patient, client

**Doctor**:
A clinician who receives the **User**'s exported report. They never use the app directly.
_Avoid_: Physician, provider
