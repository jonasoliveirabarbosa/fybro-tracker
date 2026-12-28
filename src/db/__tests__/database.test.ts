import { eq, sql } from 'drizzle-orm';
import { openDatabaseSync } from 'expo-sqlite';

import type * as DatabaseModule from '../database';
import migrations from '../migrations/migrations';
import * as schema from '../schema';

const now = { createdAt: 0, createdUtcOffsetMin: 60, updatedAt: 0, updatedUtcOffsetMin: 60 };
const checkIn = { id: 'c1', date: '2026-12-28', ...now };

/** A fresh copy of the module, as after an app restart. The database file stays. */
function restartApp(): typeof DatabaseModule {
  let fresh!: typeof DatabaseModule;
  jest.isolateModules(() => {
    // The same mock, so the restarted app opens the same file.
    jest.doMock('expo-sqlite', () => ({ openDatabaseSync }));
    fresh = require('../database');
  });
  return fresh;
}

const wipe = () => {
  const db = openDatabaseSync('fybro.db');
  db.execSync('PRAGMA foreign_keys = OFF');
  const tables = [
    ...Object.values(migrations.migrations)
      .join()
      .matchAll(/CREATE TABLE `(\w+)`/g),
  ];
  for (const [, name] of tables) db.execSync(`DROP TABLE IF EXISTS ${name}`);
  db.execSync('DROP TABLE IF EXISTS __drizzle_migrations');
  db.closeSync();
};

beforeEach(wipe);

describe('first launch', () => {
  it('adds the six Symptoms, with sleep quality and mood rated the other way round', async () => {
    const app = restartApp();
    await app.initDatabase();
    expect(app.listSymptoms().map((s) => [s.key, s.higherIsBetter])).toEqual([
      ['pain', false],
      ['fatigue', false],
      ['sleep_quality', true],
      ['fibro_fog', false],
      ['stiffness', false],
      ['mood', true],
    ]);
  });

  it('refuses to be used before it is ready', () => {
    expect(() => restartApp().getDatabase()).toThrow('not ready');
  });
});

describe('later launches', () => {
  it('keeps the data and does not add the Symptoms twice', async () => {
    const first = restartApp();
    await first.initDatabase();
    first.getDatabase().insert(schema.checkIns).values(checkIn).run();
    first.getDatabase().update(schema.symptoms).set({ sortOrder: 9 }).run();

    const second = restartApp();
    await second.initDatabase();
    expect(second.getDatabase().select().from(schema.checkIns).all()).toHaveLength(1);
    expect(second.listSymptoms().map((s) => s.sortOrder)).toEqual([9, 9, 9, 9, 9, 9]);
  });

  it('upgrades a phone that has the first version of the database', async () => {
    const old = openDatabaseSync('fybro.db');
    for (const statement of migrations.migrations.m0000.split('--> statement-breakpoint')) {
      old.execSync(statement);
    }
    old.execSync(`
      CREATE TABLE __drizzle_migrations (id SERIAL PRIMARY KEY, hash text NOT NULL, created_at numeric);
      INSERT INTO __drizzle_migrations (hash, created_at) VALUES ('', ${migrations.journal.entries[0].when});
      INSERT INTO check_ins VALUES ('c1', '2026-12-28', 0, 7, NULL, 0, 60, 0, 60);`);
    old.closeSync();

    const app = restartApp();
    await app.initDatabase();
    const db = app.getDatabase();
    db.insert(schema.checkIns)
      .values({ ...checkIn, id: 'c2' })
      .run();
    expect(db.select().from(schema.checkIns).all()).toHaveLength(2);
  });

  it('leaves the data as it was when an upgrade fails halfway, and can be retried', async () => {
    const first = restartApp();
    await first.initDatabase();
    first.getDatabase().insert(schema.checkIns).values(checkIn).run();

    const entry = {
      ...migrations.journal.entries[0],
      idx: 99,
      when: Date.now() * 2,
      tag: 'broken',
    };
    migrations.journal.entries.push(entry);
    migrations.migrations.m0099 =
      'DELETE FROM check_ins;--> statement-breakpoint\nINSERT INTO nowhere VALUES (1);';
    try {
      // Runs against the patched migrations, which isolateModules would reload.
      let second!: typeof DatabaseModule;
      jest.isolateModules(() => {
        jest.doMock('expo-sqlite', () => ({ openDatabaseSync }));
        jest.doMock('../migrations/migrations', () => ({ __esModule: true, default: migrations }));
        second = require('../database');
      });
      await expect(second.initDatabase()).rejects.toThrow();
      expect(() => second.getDatabase()).toThrow('not ready');

      migrations.migrations.m0099 = 'CREATE TABLE extra (id text);';
      await second.initDatabase();
      expect(second.getDatabase().select().from(schema.checkIns).all()).toHaveLength(1);
      second.getDatabase().run(sql`DROP TABLE extra`);
    } finally {
      migrations.journal.entries.pop();
      delete migrations.migrations.m0099;
      jest.dontMock('../migrations/migrations');
    }
  });
});

describe('rules the database enforces', () => {
  let db: ReturnType<typeof DatabaseModule.getDatabase>;
  let pain: string;

  beforeEach(async () => {
    const app = restartApp();
    await app.initDatabase();
    db = app.getDatabase();
    pain = app.listSymptoms()[0].id;
    db.insert(schema.checkIns).values(checkIn).run();
  });

  const addCheckIn = (values: Partial<typeof schema.checkIns.$inferInsert>) => () =>
    db
      .insert(schema.checkIns)
      .values({ ...checkIn, id: 'c2', date: '2026-12-27', ...values })
      .run();

  it('allows several Check-ins on a date, but only one with Sleep Hours', () => {
    const { date } = checkIn;
    expect(addCheckIn({ id: 'c2', date, sleepHours: 7 })).not.toThrow();
    expect(addCheckIn({ id: 'c3', date })).not.toThrow();
    expect(addCheckIn({ id: 'c4', date, sleepHours: 6 })).toThrow();
    expect(addCheckIn({ id: 'c5', sleepHours: 6 })).not.toThrow();
  });

  it.each(['2026-02-30', '2026-2-3', '28/12/2026', '', '2026-12-28T10:00'])(
    'rejects %p as a date',
    (date) => expect(addCheckIn({ date })).toThrow(),
  );

  it.each([-0.5, 7.25, 16.5])('rejects %p Sleep Hours', (sleepHours) =>
    expect(addCheckIn({ sleepHours })).toThrow(),
  );

  it.each([null, 0, 7.5, 16])('accepts %p Sleep Hours', (sleepHours) =>
    expect(addCheckIn({ sleepHours })).not.toThrow(),
  );

  it.each([-1, 11, 5.5])('rejects a Rating of %p', (value) =>
    expect(() =>
      db.insert(schema.ratings).values({ checkInId: 'c1', symptomId: pain, value }).run(),
    ).toThrow(),
  );

  it('rejects a Rating for an unknown Symptom', () => {
    expect(() =>
      db.insert(schema.ratings).values({ checkInId: 'c1', symptomId: 'nope', value: 5 }).run(),
    ).toThrow();
  });

  it('requires an Exercise Type for Exercise only', () => {
    db.insert(schema.exerciseTypes).values({ id: 'e1', name: 'Walking', nameKey: 'walking' }).run();
    const add = (id: string, kind: 'exercise' | 'work', exerciseTypeId: string | null) => () =>
      db
        .insert(schema.activities)
        .values({ id, checkInId: 'c1', kind, exerciseTypeId, durationMin: 30, intensity: 4 })
        .run();
    expect(add('a1', 'exercise', null)).toThrow();
    expect(add('a2', 'work', 'e1')).toThrow();
    expect(add('a3', 'exercise', 'e1')).not.toThrow();
    expect(add('a4', 'work', null)).not.toThrow();
  });

  it('deletes everything in a Check-in with it', () => {
    db.insert(schema.ratings).values({ checkInId: 'c1', symptomId: pain, value: 0 }).run();
    db.insert(schema.checkInPainAreas).values({ checkInId: 'c1', areaKey: 'neck' }).run();
    db.delete(schema.checkIns).where(eq(schema.checkIns.id, 'c1')).run();
    expect(db.select().from(schema.ratings).all()).toEqual([]);
    expect(db.select().from(schema.checkInPainAreas).all()).toEqual([]);
  });
});
