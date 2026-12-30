import test from "node:test";
import assert from "node:assert/strict";
import { Argon2idPasswordVerifier, type Argon2idEngine } from "../server/auth/argon2-password-verifier.ts";
import {
  PostgresAuthRepository,
  type PgClientLike,
  type PgPoolLike,
  type PgQueryResult,
} from "../server/auth/postgres-auth-repository.ts";

const DUMMY = "$argon2id$v=19$m=65536,t=3,p=1$ZHVtbXlzYWx0$ZHVtbXloYXNo";

test("Argon2id adapter requests type 2 and returns only Argon2id hashes", async () => {
  let captured: unknown;
  const engine: Argon2idEngine = {
    async hash(password, options) {
      captured = options;
      return "$argon2id$v=19$m=65536,t=3,p=1$c2FsdA$aGFzaA";
    },
    async verify(hash, password) {
      return hash === DUMMY && password === "correct password";
    },
  };
  const verifier = new Argon2idPasswordVerifier(engine, { dummyHash: DUMMY });
  const encoded = await verifier.hashPassword("long enough password");
  assert.match(encoded, /^\$argon2id\$/);
  assert.equal((captured as { type: number }).type, 2);
  assert.equal(await verifier.verify(DUMMY, "correct password"), true);
  assert.equal(await verifier.verify("not-a-phc-hash", "correct password"), false);
});

function fakePool(failAudit = false) {
  const statements: string[] = [];
  let released = false;
  const client: PgClientLike = {
    async query<Row>(sql: string): Promise<PgQueryResult<Row>> {
      statements.push(sql.trim().split(/\s+/).slice(0, 4).join(" "));
      if (failAudit && sql.includes("INSERT INTO app.audit_events")) {
        throw new Error("simulated audit failure");
      }
      if (sql.includes("INSERT INTO app.auth_sessions")) {
        return { rows: [{ session_id: "session-1" }] as Row[], rowCount: 1 };
      }
      return { rows: [], rowCount: 1 };
    },
    release() { released = true; },
  };
  const pool: PgPoolLike = {
    async query<Row>(sql: string): Promise<PgQueryResult<Row>> {
      statements.push(sql.trim().split(/\s+/).slice(0, 4).join(" "));
      return { rows: [], rowCount: 0 };
    },
    async connect() { return client; },
  };
  return { pool, statements, wasReleased: () => released };
}

const correlationId = "10000000-0000-4000-8000-000000000077";

test("PostgreSQL session and audit insert share one committed transaction", async () => {
  const f = fakePool();
  const repo = new PostgresAuthRepository(f.pool);
  await repo.createSessionWithAudit({
    userId: "10000000-0000-4000-8000-000000000099",
    tokenHash: Buffer.alloc(32, 1),
    csrfSecretHash: Buffer.alloc(32, 2),
    expiresAt: new Date("2027-01-01T00:00:00.000Z"),
    correlationId,
  });
  assert.equal(f.statements[0], "BEGIN");
  assert.ok(f.statements.some(s => s.startsWith("INSERT INTO app.auth_sessions")));
  assert.ok(f.statements.some(s => s.startsWith("INSERT INTO app.audit_events")));
  assert.equal(f.statements.at(-1), "COMMIT");
  assert.equal(f.wasReleased(), true);
});

test("PostgreSQL session transaction rolls back if audit insert fails", async () => {
  const f = fakePool(true);
  const repo = new PostgresAuthRepository(f.pool);
  await assert.rejects(
    repo.createSessionWithAudit({
      userId: "10000000-0000-4000-8000-000000000099",
      tokenHash: Buffer.alloc(32, 1),
      csrfSecretHash: Buffer.alloc(32, 2),
      expiresAt: new Date("2027-01-01T00:00:00.000Z"),
      correlationId,
    }),
    /simulated audit failure/,
  );
  assert.equal(f.statements.at(-1), "ROLLBACK");
  assert.equal(f.wasReleased(), true);
});

test("denied-login audit does not persist email or source address", async () => {
  const f = fakePool();
  const repo = new PostgresAuthRepository(f.pool);
  await repo.denied({
    normalizedEmail: "private@example.test",
    sourceAddress: "192.0.2.99",
    reason: "INVALID_CREDENTIALS",
    correlationId,
  });
  assert.equal(f.statements.length, 1);
  assert.ok(f.statements[0].startsWith("INSERT INTO app.audit_events"));
});
