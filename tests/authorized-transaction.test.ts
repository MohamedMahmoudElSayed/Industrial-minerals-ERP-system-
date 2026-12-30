import test from "node:test";
import assert from "node:assert/strict";
import { withAuthorizedTransaction } from "../server/auth/authorized-transaction.ts";
import type { PgClientLike, PgPoolLike, PgQueryResult } from "../server/auth/postgres-auth-repository.ts";

const scope = {
  userId: "11111111-1111-4111-8111-111111111111",
  companyId: "22222222-2222-4222-8222-222222222222",
  plantId: "33333333-3333-4333-8333-333333333333",
  roleCode: "PLANT_MANAGER",
  permissions: ["production.record"] as const,
};

test("authorized transaction pins tenant context to the same client and commits", async () => {
  const calls: Array<{ sql: string; values?: unknown[] }> = [];
  let released = false;
  const client: PgClientLike = {
    async query<Row>(sql: string, values?: unknown[]): Promise<PgQueryResult<Row>> {
      calls.push({ sql, values });
      return { rows: [], rowCount: 0 };
    },
    release() { released = true; },
  };
  const pool: PgPoolLike = {
    async query<Row>(): Promise<PgQueryResult<Row>> { throw new Error("pool-level query must not be used"); },
    async connect() { return client; },
  };

  const result = await withAuthorizedTransaction(pool, scope, async (transactionClient) => {
    assert.equal(transactionClient, client);
    await transactionClient.query("INSERT INTO app.test_operation DEFAULT VALUES");
    return "saved";
  });

  assert.equal(result, "saved");
  assert.equal(calls[0].sql, "BEGIN");
  assert.match(calls[1].sql, /set_config\('app.user_id'/);
  assert.deepEqual(calls[1].values, [scope.userId, scope.companyId, scope.plantId]);
  assert.equal(calls[2].sql, "INSERT INTO app.test_operation DEFAULT VALUES");
  assert.equal(calls[3].sql, "COMMIT");
  assert.equal(released, true);
});

test("authorized transaction rolls back and releases client after domain failure", async () => {
  const calls: string[] = [];
  let released = false;
  const client: PgClientLike = {
    async query<Row>(sql: string): Promise<PgQueryResult<Row>> {
      calls.push(sql);
      return { rows: [], rowCount: 0 };
    },
    release() { released = true; },
  };
  const pool: PgPoolLike = {
    async query<Row>(): Promise<PgQueryResult<Row>> { throw new Error("pool-level query must not be used"); },
    async connect() { return client; },
  };

  await assert.rejects(
    withAuthorizedTransaction(pool, scope, async () => { throw new Error("domain failure"); }),
    /domain failure/,
  );
  assert.deepEqual(calls, ["BEGIN", "SELECT set_config('app.user_id', $1, true), set_config('app.company_id', $2, true), set_config('app.plant_id', $3, true)", "ROLLBACK"]);
  assert.equal(released, true);
});
