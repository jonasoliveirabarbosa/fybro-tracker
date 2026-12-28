import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

// Runs the app's real SQL on Node's SQLite, through the few expo-sqlite methods Drizzle calls.

const folder = mkdtempSync(join(tmpdir(), 'fybro-test-'));

const toSql = (v: unknown) => (typeof v === 'boolean' ? Number(v) : v) as SQLInputValue;

export function openDatabaseSync(name: string) {
  const db = new DatabaseSync(join(folder, name));
  return {
    execSync: (source: string) => db.exec(source),
    closeSync: () => db.close(),
    prepareSync(source: string) {
      const statement = db.prepare(source);
      return {
        executeSync(params: unknown[]) {
          const values = params.map(toSql);
          if (statement.columns().length > 0) {
            const rows = statement.all(...values);
            return { getAllSync: () => rows, getFirstSync: () => rows[0] ?? null };
          }
          const { changes, lastInsertRowid } = statement.run(...values);
          return { changes: Number(changes), lastInsertRowId: Number(lastInsertRowid) };
        },
        executeForRawResultSync(params: unknown[]) {
          const rows = statement.all(...params.map(toSql)).map((row) => Object.values(row));
          return { getAllSync: () => rows };
        },
      };
    },
  };
}
