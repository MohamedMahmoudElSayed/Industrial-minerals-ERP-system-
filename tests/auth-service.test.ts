import test from "node:test";
import assert from "node:assert/strict";
import { AuthService, type AuthRepository, type AuthSessionRecord, type AuthUserRecord } from "../server/auth/auth-service.ts";

const DUMMY = "$argon2id$v=19$m=65536,t=3,p=1$ZHVtbXlzYWx0$ZHVtbXloYXNo";

function fixture(status: AuthUserRecord["status"] = "ACTIVE") {
  const user: AuthUserRecord = {
    userId: "user-a",
    email: "operator@example.test",
    passwordHash: "$argon2id$v=19$m=65536,t=3,p=1$c2FsdHNhbHQ$ZmFrZWhhc2g",
    status,
  };
  const sessions = new Map<string, AuthSessionRecord>();
  const denied: string[] = [];
  let allow = true;
  let verifyCalls = 0;
  const repo: AuthRepository = {
    async findUserByNormalizedEmail(email) {
      return email === user.email ? user : null;
    },
    async createSessionWithAudit(input) {
      sessions.set(input.tokenHash.toString("hex"), {
        sessionId: "session-a",
        userId: input.userId,
        tokenHash: input.tokenHash,
        csrfSecretHash: input.csrfSecretHash,
        expiresAt: input.expiresAt,
        revokedAt: null,
      });
    },
    async findSessionByTokenHash(hash) {
      const session = sessions.get(hash.toString("hex"));
      return session ? { session, userStatus: user.status } : null;
    },
    async revokeSessionWithAudit(sessionId) {
      for (const session of sessions.values()) {
        if (session.sessionId === sessionId) session.revokedAt = new Date();
      }
    },
  };
  const service = new AuthService({
    repository: repo,
    passwords: {
      dummyHash: DUMMY,
      async verify(hash, password) {
        verifyCalls += 1;
        return hash === user.passwordHash && password === "correct horse battery staple";
      },
    },
    rateLimiter: { async allow() { return allow; } },
    audit: { async denied(event) { denied.push(event.reason); } },
    now: () => new Date("2026-12-30T10:00:00.000Z"),
  });
  return {
    service,
    denied,
    sessions,
    get verifyCalls() { return verifyCalls; },
    setAllow(value: boolean) { allow = value; },
  };
}

test("successful login returns opaque tokens and persists only token hashes", async () => {
  const f = fixture();
  const result = await f.service.login({
    email: " OPERATOR@EXAMPLE.TEST ",
    password: "correct horse battery staple",
    sourceAddress: "192.0.2.10",
    correlationId: "correlation-a",
  });
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.match(result.sessionToken, /^[A-Za-z0-9_-]{43}$/);
  assert.match(result.csrfToken, /^[A-Za-z0-9_-]{43}$/);
  assert.equal(f.sessions.size, 1);
  const stored = [...f.sessions.values()][0].tokenHash;
  assert.equal(stored.length, 32);
  assert.notEqual(stored.toString("hex"), Buffer.from(result.sessionToken).toString("hex"));
});

test("unknown user still invokes password verifier with dummy Argon2id hash", async () => {
  const f = fixture();
  const result = await f.service.login({
    email: "missing@example.test",
    password: "wrong",
    sourceAddress: "192.0.2.10",
    correlationId: "correlation-b",
  });
  assert.deepEqual(result, { ok: false, reason: "INVALID_CREDENTIALS" });
  assert.equal(f.verifyCalls, 1);
});

test("inactive accounts cannot create sessions", async () => {
  const f = fixture("DISABLED");
  const result = await f.service.login({
    email: "operator@example.test",
    password: "correct horse battery staple",
    sourceAddress: "192.0.2.10",
    correlationId: "correlation-c",
  });
  assert.deepEqual(result, { ok: false, reason: "INVALID_CREDENTIALS" });
  assert.equal(f.sessions.size, 0);
});

test("rate-limited login is denied before password verification", async () => {
  const f = fixture();
  f.setAllow(false);
  const result = await f.service.login({
    email: "operator@example.test",
    password: "correct horse battery staple",
    sourceAddress: "192.0.2.10",
    correlationId: "correlation-d",
  });
  assert.deepEqual(result, { ok: false, reason: "RATE_LIMITED" });
  assert.equal(f.verifyCalls, 0);
  assert.deepEqual(f.denied, ["RATE_LIMITED"]);
});

test("session authentication rejects malformed and revoked tokens", async () => {
  const f = fixture();
  assert.equal(await f.service.authenticateSession("not-a-token"), null);
  const login = await f.service.login({
    email: "operator@example.test",
    password: "correct horse battery staple",
    sourceAddress: "192.0.2.10",
    correlationId: "correlation-e",
  });
  assert.equal(login.ok, true);
  if (!login.ok) return;
  assert.equal((await f.service.authenticateSession(login.sessionToken))?.userId, "user-a");
  assert.equal(await f.service.revokeSession(login.sessionToken, "correlation-f"), true);
  assert.equal(await f.service.authenticateSession(login.sessionToken), null);
});

test("CSRF token is session-bound and rejected after session revocation", async () => {
  const f = fixture();
  const login = await f.service.login({
    email: "operator@example.test",
    password: "correct horse battery staple",
    sourceAddress: "192.0.2.10",
    correlationId: "correlation-g",
  });
  assert.equal(login.ok, true);
  if (!login.ok) return;
  assert.equal(await f.service.verifyCsrfToken(login.sessionToken, login.csrfToken), true);
  assert.equal(await f.service.verifyCsrfToken(login.sessionToken, "wrong-token"), false);
  assert.equal(await f.service.verifyCsrfToken("invalid", login.csrfToken), false);
  await f.service.revokeSession(login.sessionToken, "correlation-h");
  assert.equal(await f.service.verifyCsrfToken(login.sessionToken, login.csrfToken), false);
});
