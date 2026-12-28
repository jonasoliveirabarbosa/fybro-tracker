import { sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  primaryKey,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core';

import type { PainArea } from './pain-areas';

// Terms are defined in GLOSSARY.md. After a change here, run `npm run db:generate`.

/** A date can have several Check-ins. */
export const checkIns = sqliteTable(
  'check_ins',
  {
    id: text('id').primaryKey(),
    /** The local calendar date, YYYY-MM-DD. Never converted between timezones. */
    date: text('date').notNull(),
    flare: integer('flare', { mode: 'boolean' }).notNull().default(false),
    /** Belongs to the day, so only one of its Check-ins can have it. */
    sleepHours: real('sleep_hours'),
    note: text('note'),
    /**
     * Milliseconds since the epoch, with the phone's offset from UTC at that moment in minutes.
     * The offset gives the local day of recording, even after the User travels.
     */
    createdAt: integer('created_at').notNull(),
    createdUtcOffsetMin: integer('created_utc_offset_min').notNull(),
    updatedAt: integer('updated_at').notNull(),
    updatedUtcOffsetMin: integer('updated_utc_offset_min').notNull(),
  },
  (t) => [
    index('check_ins_by_date').on(t.date),
    uniqueIndex('check_ins_one_sleep_hours_per_date')
      .on(t.date)
      .where(sql`${t.sleepHours} IS NOT NULL`),
    check('check_ins_date', sql`${t.date} IS date(${t.date})`),
    check('check_ins_flare', sql`${t.flare} IN (0, 1)`),
    check(
      'check_ins_sleep_hours',
      sql`${t.sleepHours} IS NULL OR (${t.sleepHours} BETWEEN 0 AND 16 AND ${t.sleepHours} * 2 = round(${t.sleepHours} * 2))`,
    ),
  ],
);

export const symptoms = sqliteTable(
  'symptoms',
  {
    id: text('id').primaryKey(),
    /** Built-in names come from the translation files, looked up by this key. */
    key: text('key').notNull().unique(),
    builtIn: integer('built_in', { mode: 'boolean' }).notNull(),
    /** Whether a Rating of 10 is the best (sleep quality, mood) or the worst (pain). */
    higherIsBetter: integer('higher_is_better', { mode: 'boolean' }).notNull(),
    sortOrder: integer('sort_order').notNull(),
    archivedAt: integer('archived_at'),
  },
  (t) => [
    check('symptoms_built_in', sql`${t.builtIn} IN (0, 1)`),
    check('symptoms_higher_is_better', sql`${t.higherIsBetter} IN (0, 1)`),
  ],
);

/** An unrated Symptom has no row, which is not the same as a Rating of 0. */
export const ratings = sqliteTable(
  'ratings',
  {
    checkInId: text('check_in_id')
      .notNull()
      .references(() => checkIns.id, { onDelete: 'cascade' }),
    symptomId: text('symptom_id')
      .notNull()
      .references(() => symptoms.id),
    value: integer('value').notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.checkInId, t.symptomId] }),
    index('ratings_symptom_id').on(t.symptomId),
    check('ratings_value', sql`typeof(${t.value}) = 'integer' AND ${t.value} BETWEEN 0 AND 10`),
  ],
);

export const checkInPainAreas = sqliteTable(
  'check_in_pain_areas',
  {
    checkInId: text('check_in_id')
      .notNull()
      .references(() => checkIns.id, { onDelete: 'cascade' }),
    areaKey: text('area_key').$type<PainArea>().notNull(),
  },
  (t) => [primaryKey({ columns: [t.checkInId, t.areaKey] })],
);

export const exerciseTypes = sqliteTable('exercise_types', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  /** The lowercased name, so that "Walking" and "walking" are the same type. */
  nameKey: text('name_key').notNull().unique(),
  archivedAt: integer('archived_at'),
});

export const activities = sqliteTable(
  'activities',
  {
    id: text('id').primaryKey(),
    checkInId: text('check_in_id')
      .notNull()
      .references(() => checkIns.id, { onDelete: 'cascade' }),
    kind: text('kind', { enum: ['exercise', 'work'] }).notNull(),
    exerciseTypeId: text('exercise_type_id').references(() => exerciseTypes.id),
    durationMin: integer('duration_min').notNull(),
    intensity: integer('intensity').notNull(),
  },
  (t) => [
    index('activities_check_in_id').on(t.checkInId),
    index('activities_exercise_type_id').on(t.exerciseTypeId),
    check('activities_kind', sql`${t.kind} IN ('exercise', 'work')`),
    // Exercise always has an Exercise Type, and Work never does.
    check(
      'activities_exercise_type',
      sql`(${t.kind} = 'exercise') = (${t.exerciseTypeId} IS NOT NULL)`,
    ),
    check(
      'activities_duration',
      sql`typeof(${t.durationMin}) = 'integer' AND ${t.durationMin} > 0`,
    ),
    check(
      'activities_intensity',
      sql`typeof(${t.intensity}) = 'integer' AND ${t.intensity} BETWEEN 0 AND 10`,
    ),
  ],
);

export const settings = sqliteTable('settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});
