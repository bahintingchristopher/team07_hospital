import { expect, test } from "vitest";

import { splitSqlStatements } from "./sql-statements.mjs";

test("keeps semicolons inside dollar-quoted blocks", () => {
  const sql = `DO $$
BEGIN
  CREATE TYPE example AS ENUM ('first', 'second');
END
$$;
CREATE TABLE example_table (id integer);`;

  expect(splitSqlStatements(sql)).toEqual([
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

  expect(splitSqlStatements(sql)).toEqual([
    "INSERT INTO example VALUES ('a;b')",
    `-- ignore ;
/* ignore ; /* nested ; */ still ignored */
SELECT "column;name" FROM example`,
  ]);
});
