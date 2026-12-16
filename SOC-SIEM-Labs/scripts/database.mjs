import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';

// Implement just the D1 calls used in server/worker.mjs.
export function openDatabase(filename = ':memory:') {
  const db = new DatabaseSync(filename);
  if (!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='practice_workspaces'").get()) {
    db.exec(readFileSync(new URL('../drizzle/0000_practice_workspaces.sql', import.meta.url), 'utf8'));
  }
  return {
    prepare(sql) {
      const statement = db.prepare(sql);
      return {
        bind(...params) {
          return {
            first: () => statement.get(...params),
            run: () => ({ meta: statement.run(...params) })
          };
        }
      };
    },
    close: () => db.close()
  };
}
