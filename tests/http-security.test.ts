import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import type { Server } from "node:http";
import { createHttpSecurity, mountAuthenticationRoutes } from "../server/auth/http-security.ts";
import type { AuthService } from "../server/auth/auth-service.ts";
import type { AuthorizationService } from "../server/auth/authorization-service.ts";

const userId = "11111111-1111-4111-8111-111111111111";
const companyId = "22222222-2222-4222-8222-222222222222";
const sessionToken = "a".repeat(43);
const csrfToken = "b".repeat(43);
const origin = "https://erp.example.test";

async function close(server: Server): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
}

test("HTTP security enforces origin, session, CSRF, permission and logout lifecycle", async () => {
  let revoked = false;
  const auth = {
    async login() {
      return {
        ok: true as const,
        sessionToken,
        csrfToken,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        user: { userId, email: "operator@example.test" },
      };
    },
    async authenticateSession(token: unknown) {
      return token === sessionToken && !revoked
        ? { userId, sessionId: "session-1", expiresAt: new Date(Date.now() + 60 * 60 * 1000) }
        : null;
    },
    async verifyCsrfToken(token: unknown, candidate: unknown) {
      return token === sessionToken && candidate === csrfToken && !revoked;
    },
    async revokeSession(token: unknown) {
      if (token === sessionToken) revoked = true;
      return token === sessionToken;
    },
  } as unknown as AuthService;

  const authorization = {
    async authorize(input: { authenticatedUserId: string; requestedCompanyId: string; permission: string }) {
      assert.equal(input.authenticatedUserId, userId);
      assert.equal(input.requestedCompanyId, companyId);
      assert.ok(input.permission === "production.read" || input.permission === "production.record");
      return {
        userId,
        companyId,
        plantId: null,
        roleCode: "PLANT_MANAGER",
        permissions: ["production.read"],
      };
    },
  } as unknown as AuthorizationService;

  const app = express();
  app.use(express.json({ limit: "16kb" }));
  const security = createHttpSecurity({ auth, authorization, allowedOrigins: [origin] });
  mountAuthenticationRoutes(app, security);
  app.get("/api/companies/:companyId/production", security.authenticate,
    security.requirePermission("production.read"), (_request, response) => response.status(200).json({ ok: true }));
  app.post("/api/companies/:companyId/production", security.authenticate, security.csrf,
    security.requirePermission("production.record"), (_request, response) => response.status(201).json({ ok: true }));

  const server = app.listen(0, "127.0.0.1");
  await new Promise<void>((resolve) => server.once("listening", resolve));
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  const base = `http://127.0.0.1:${address.port}`;

  try {
    const deniedOrigin = await fetch(`${base}/auth/login`, {
      method: "POST",
      headers: { origin: "https://attacker.example", "content-type": "application/json" },
      body: JSON.stringify({ email: "operator@example.test", password: "irrelevant" }),
    });
    assert.equal(deniedOrigin.status, 403);

    const login = await fetch(`${base}/auth/login`, {
      method: "POST",
      headers: { origin, "content-type": "application/json" },
      body: JSON.stringify({ email: "operator@example.test", password: "correct horse battery staple" }),
    });
    assert.equal(login.status, 200);
    const setCookie = login.headers.get("set-cookie");
    assert.ok(setCookie);
    assert.match(setCookie, /HttpOnly/i);
    assert.match(setCookie, /Secure/i);
    assert.match(setCookie, /SameSite=Strict/i);
    const cookie = setCookie.split(";")[0];

    const protectedRead = await fetch(`${base}/api/companies/${companyId}/production`, {
      headers: { cookie },
    });
    assert.equal(protectedRead.status, 200);

    const missingCsrf = await fetch(`${base}/api/companies/${companyId}/production`, {
      method: "POST",
      headers: { cookie, origin, "content-type": "application/json" },
      body: "{}",
    });
    assert.equal(missingCsrf.status, 403);

    const protectedWrite = await fetch(`${base}/api/companies/${companyId}/production`, {
      method: "POST",
      headers: { cookie, origin, "x-erp-csrf-token": csrfToken, "content-type": "application/json" },
      body: "{}",
    });
    assert.equal(protectedWrite.status, 201);

    const logout = await fetch(`${base}/auth/logout`, {
      method: "POST",
      headers: { cookie, origin, "x-erp-csrf-token": csrfToken },
    });
    assert.equal(logout.status, 204);

    const afterLogout = await fetch(`${base}/api/companies/${companyId}/production`, {
      headers: { cookie },
    });
    assert.equal(afterLogout.status, 401);
  } finally {
    await close(server);
  }
});
