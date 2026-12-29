import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

// Runs the app's real SQL on Node's SQLite, through the few expo-sqlite methods Drizzle calls.

const folder = mkdtempSync(join(tmpdir(), 'fybro-test-'));

export const deleteDatabaseSync = (name: string) => rmSync(join(folder, name), { force: true });

export function openDatabaseSync(name: string) {
  const db = new DatabaseSync(join(folder, name));
  return {
    execSync: (source: string) => db.exec(source),
    closeSync: () => db.close(),
    prepareSync(source: string) {
      const statement = db.prepare(source);
      return {
        executeSync(params: SQLInputValue[]) {
          if (statement.columns().length > 0) {
            const rows = statement.all(...params);
            return { getAllSync: () => rows, getFirstSync: () => rows[0] ?? null };
          }
          const { changes, lastInsertRowid } = statement.run(...params);
          return { changes: Number(changes), lastInsertRowId: Number(lastInsertRowid) };
        },
        executeForRawResultSync(params: SQLInputValue[]) {
          statement.setReturnArrays(true);
          const rows = statement.all(...params);
          return { getAllSync: () => rows };
        },
      };
    },
  };
}
