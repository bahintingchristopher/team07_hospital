import assert from "node:assert/strict";
import test from "node:test";

import { splitSqlStatements } from "./sql-statements.mjs";

test("keeps semicolons inside dollar-quoted blocks", () => {
  const sql = `DO $$
BEGIN
  CREATE TYPE example AS ENUM ('first', 'second');
END
$$;
CREATE TABLE example_table (id integer);`;

  assert.deepEqual(splitSqlStatements(sql), [
    `DO $$
BEGIN
  CREATE TYPE example AS ENUM ('first', 'second');
END
$$`,
    "CREATE TABLE example_table (id integer)",
  ]);
});

test("ignores semicolons in strings and comments", () => {
  const sql = `INSERT INTO example VALUES ('a;b'); -- ignore ;
/* ignore ; /* nested ; */ still ignored */
SELECT "column;name" FROM example;`;

  assert.deepEqual(splitSqlStatements(sql), [
    "INSERT INTO example VALUES ('a;b')",
    `-- ignore ;
/* ignore ; /* nested ; */ still ignored */
SELECT "column;name" FROM example`,
  ]);
});
