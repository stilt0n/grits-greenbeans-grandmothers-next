import { afterAll, beforeAll, it as bunIt } from 'bun:test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClient, type Client } from '@libsql/client';
import { drizzle } from 'drizzle-orm/libsql';
import { migrate } from 'drizzle-orm/libsql/migrator';
import { dbStorage, type Db } from '@/db';
import * as schema from '@/db/schema';

// Registers beforeAll hooks that build an isolated libsql db and run
// migrations against it. The returned `it` wraps each test body in
// dbStorage.run() so getDb() resolves to the test db.
//
// bun:test used to leak AsyncLocalStorage.enterWith() from beforeEach into
// the test body. Bun 1.4.1 dropped that leak, matching Node.js, so the
// store has to be entered in the same callback as the test.
//
// We use a per-suite temp file rather than `:memory:` because libsql's
// client.transaction() opens a second connection, and `:memory:` databases
// are scoped per-connection — meaning any test exercising createRecipe /
// updateRecipe (which use db.transaction) would see an empty schema.
//
// The temp-file path is constructed locally and never reads from process.env,
// which keeps this helper as one of the safety layers preventing any test
// from accidentally reaching prod.
export const setupTestDb = () => {
  let testDb: Db;
  let client: Client | undefined;
  let tmpDir: string | undefined;

  beforeAll(async () => {
    tmpDir = mkdtempSync(join(tmpdir(), 'ggg-test-db-'));
    const url = `file:${join(tmpDir, 'test.db')}`;
    client = createClient({ url });
    testDb = drizzle(client, { schema });
    await migrate(testDb, { migrationsFolder: './migrations' });
  });

  afterAll(() => {
    client?.close();
    if (tmpDir) rmSync(tmpDir, { recursive: true, force: true });
  });

  const getTestDb = () => testDb;

  const it = ((
    name: string,
    fn: () => void | Promise<unknown>,
    timeout?: number
  ) => bunIt(name, () => dbStorage.run(testDb, fn), timeout)) as typeof bunIt;

  return { getTestDb, it };
};
