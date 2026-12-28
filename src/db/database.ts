import { asc, isNull } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import { openDatabaseSync } from 'expo-sqlite';

import { BUILT_IN_SYMPTOMS } from './built-in-symptoms';
import migrations from './migrations/migrations';
import * as schema from './schema';

export const DATABASE_NAME = 'fybro.db';

function connect() {
  const client = openDatabaseSync(DATABASE_NAME);
  return { client, db: drizzle(client, { schema }) };
}

type Database = ReturnType<typeof connect>['db'];

let database: Database | null = null;

/**
 * Opens the database, upgrades it and adds the built-in Symptoms. If this throws, the data is as it
 * was: the upgrade runs in one transaction. It is safe to call again.
 */
export async function initDatabase(): Promise<void> {
  if (database) return;
  const { client, db } = connect();
  try {
    // An upgrade that rebuilds a table needs this off, and SQLite ignores it inside a transaction.
    client.execSync('PRAGMA foreign_keys = OFF');
    await migrate(db, migrations);
    client.execSync('PRAGMA foreign_keys = ON');
    db.insert(schema.symptoms)
      .values(BUILT_IN_SYMPTOMS.map((s) => ({ ...s, builtIn: true })))
      .onConflictDoNothing()
      .run();
    database = db;
  } catch (error) {
    client.closeSync();
    throw error;
  }
}

export function getDatabase(): Database {
  if (!database) throw new Error('The database is not ready: call initDatabase() first.');
  return database;
}

/** The Symptoms to rate, in the order they are shown. */
export function listSymptoms() {
  return getDatabase()
    .select()
    .from(schema.symptoms)
    .where(isNull(schema.symptoms.archivedAt))
    .orderBy(asc(schema.symptoms.sortOrder))
    .all();
}
