import { randomUUID } from "node:crypto";
import type { Request, RequestHandler, Response } from "express";
import type { AuthService } from "./auth-service.ts";
import {
  AuthorizationDenied,
  type AuthorizationService,
  type Permission,
  type AuthorizedScope,
} from "./authorization-service.ts";

const SESSION_COOKIE = "__Host-erp_session";
const SESSION_MAX_AGE_MS = 8 * 60 * 60 * 1000;

export interface HttpSecurityOptions {
  auth: AuthService;
  authorization: AuthorizationService;
  allowedOrigins: readonly string[];
  /** Configure Express trust proxy separately, only for known proxy CIDRs. */
  sourceAddress?: (request: Request) => string;
}

interface AuthenticatedSession {
  userId: string;
  sessionId: string;
  expiresAt: Date;
}
interface RequestSecurityState {
  session: AuthenticatedSession;
  scope?: AuthorizedScope;
}

function state(response: Response): RequestSecurityState | undefined {
  return response.locals.erpSecurity as RequestSecurityState | undefined;
}

function cookieValue(request: Request, name: string): string | undefined {
  const header = request.headers.cookie;
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const separator = part.indexOf("=");
    if (separator < 1 || part.slice(0, separator).trim() !== name) continue;
    const value = part.slice(separator + 1).trim();
    return /^[A-Za-z0-9_-]{43}$/.test(value) ? value : undefined;
  }
  return undefined;
}

function requestBody(request: Request): Record<string, unknown> {
  return request.body !== null && typeof request.body === "object" &&
    !Array.isArray(request.body) ? request.body as Record<string, unknown> : {};
}

function correlationId(): string {
  // Never accept a caller-supplied correlation ID as an audit authority.
  return randomUUID();
}

function originAllowed(request: Request, allowed: readonly string[]): boolean {
  const origin = request.get("origin");
  return typeof origin === "string" && allowed.includes(origin);
}

function clearSessionCookie(response: Response): void {
  response.clearCookie(SESSION_COOKIE, {
    httpOnly: true, secure: true, sameSite: "strict", path: "/",
  });
}

export function createHttpSecurity(options: HttpSecurityOptions) {
  if (options.allowedOrigins.length === 0 ||
      options.allowedOrigins.some((origin) => !/^https:\/\//i.test(origin))) {
    throw new Error("At least one explicit HTTPS browser origin is required");
  }

  const sourceAddress = options.sourceAddress ?? ((request: Request) => request.socket.remoteAddress ?? "unknown");

  const login: RequestHandler = async (request, response) => {
    if (!originAllowed(request, options.allowedOrigins)) {
      response.status(403).json({ error: "Request origin denied" });
      return;
    }
    const body = requestBody(request);
    try {
      const result = await options.auth.login({
        email: body.email,
        password: body.password,
        sourceAddress: sourceAddress(request),
        correlationId: correlationId(),
      });
      if (!result.ok) {
        response.status(401).json({ error: "Invalid credentials" });
        return;
      }
      response.cookie(SESSION_COOKIE, result.sessionToken, {
        httpOnly: true, secure: true, sameSite: "strict", path: "/",
        maxAge: Math.max(0, Math.min(24 * 60 * 60 * 1000, result.expiresAt.getTime() - Date.now())),
      });
      response.setHeader("Cache-Control", "no-store");
      response.status(200).json({
        user: result.user,
        csrfToken: result.csrfToken,
        expiresAt: result.expiresAt.toISOString(),
      });
    } catch {
      response.status(503).json({ error: "Authentication service unavailable" });
    }
  };

  const authenticate: RequestHandler = async (request, response, next) => {
    const token = cookieValue(request, SESSION_COOKIE);
    try {
      const session = await options.auth.authenticateSession(token);
      if (!session) {
        clearSessionCookie(response);
        response.status(401).json({ error: "Authentication required" });
        return;
      }
      response.locals.erpSecurity = { session } satisfies RequestSecurityState;
      next();
    } catch {
      response.status(503).json({ error: "Authentication service unavailable" });
    }
  };

  const csrf: RequestHandler = async (request, response, next) => {
    if (!originAllowed(request, options.allowedOrigins)) {
      response.status(403).json({ error: "Request origin denied" });
      return;
    }
    const current = state(response);
    const token = request.get("x-erp-csrf-token");
    const sessionToken = cookieValue(request, SESSION_COOKIE);
    if (!current || !await options.auth.verifyCsrfToken(sessionToken, token)) {
      response.status(403).json({ error: "CSRF validation failed" });
      return;
    }
    next();
  };

  const logout: RequestHandler = async (request, response) => {
    const sessionToken = cookieValue(request, SESSION_COOKIE);
    try {
      if (sessionToken) await options.auth.revokeSession(sessionToken, correlationId());
      clearSessionCookie(response);
      response.setHeader("Cache-Control", "no-store");
      response.status(204).end();
    } catch {
      response.status(503).json({ error: "Logout service unavailable" });
    }
  };

  const requirePermission = (permission: Permission): RequestHandler =>
    async (request, response, next) => {
      const current = state(response);
      if (!current) {
        response.status(401).json({ error: "Authentication required" });
        return;
      }
      const companyId = request.params.companyId;
      const plantId = request.params.plantId ?? null;
      try {
        const scope = await options.authorization.authorize({
          authenticatedUserId: current.session.userId,
          requestedCompanyId: companyId,
          requestedPlantId: plantId,
          permission,
        });
        current.scope = scope;
        response.locals.erpSecurity = current;
        next();
      } catch (error) {
        if (error instanceof AuthorizationDenied) {
          response.status(403).json({ error: "Access denied" });
          return;
        }
        response.status(503).json({ error: "Authorization service unavailable" });
      }
    };

  return { login, authenticate, csrf, logout, requirePermission };
}

/**
 * Mount on an Express app after a strict JSON body parser with a small limit
 * and a reviewed cookie parser. The host must set trust proxy only to known
 * reverse-proxy CIDRs and enforce TLS/HSTS at the edge.
 */
export function mountAuthenticationRoutes(
  router: { post(path: string, ...handlers: RequestHandler[]): unknown },
  security: ReturnType<typeof createHttpSecurity>,
): void {
  router.post("/auth/login", security.login);
  router.post("/auth/logout", security.authenticate, security.csrf, security.logout);
}
