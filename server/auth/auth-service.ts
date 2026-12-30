import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export type UserStatus = "INVITED" | "ACTIVE" | "LOCKED" | "DISABLED";

export interface AuthUserRecord {
  userId: string;
  email: string;
  passwordHash: string;
  status: UserStatus;
}

export interface AuthSessionRecord {
  sessionId: string;
  userId: string;
  tokenHash: Buffer;
  csrfSecretHash: Buffer;
  expiresAt: Date;
  revokedAt: Date | null;
}

export interface AuthRepository {
  findUserByNormalizedEmail(email: string): Promise<AuthUserRecord | null>;
  /** Session and SUCCESS audit event must be committed atomically. */
  createSessionWithAudit(input: {
    userId: string;
    tokenHash: Buffer;
    csrfSecretHash: Buffer;
    expiresAt: Date;
    correlationId: string;
  }): Promise<void>;
  findSessionByTokenHash(tokenHash: Buffer): Promise<{
    session: AuthSessionRecord;
    userStatus: UserStatus;
  } | null>;
  /** Revocation and its audit event must be committed atomically. */
  revokeSessionWithAudit(sessionId: string, correlationId: string): Promise<void>;
}

export interface PasswordVerifier {
  /** Production adapter MUST use Argon2id with reviewed parameters. */
  verify(encodedHash: string, candidate: string): Promise<boolean>;
  readonly dummyHash: string;
}

export interface LoginRateLimiter {
  /** Enforce both account and source-address limits in the adapter. */
  allow(normalizedEmail: string, sourceAddress: string): Promise<boolean>;
}

export interface AuthAuditSink {
  denied(input: {
    normalizedEmail: string;
    sourceAddress: string;
    reason: "RATE_LIMITED" | "INVALID_CREDENTIALS" | "ACCOUNT_INACTIVE";
    correlationId: string;
  }): Promise<void>;
}

export interface AuthServiceOptions {
  repository: AuthRepository;
  passwords: PasswordVerifier;
  rateLimiter: LoginRateLimiter;
  audit: AuthAuditSink;
  sessionLifetimeMs?: number;
  now?: () => Date;
}

export type LoginResult =
  | { ok: true; sessionToken: string; csrfToken: string; expiresAt: Date; user: { userId: string; email: string } }
  | { ok: false; reason: "INVALID_CREDENTIALS" | "RATE_LIMITED" };

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;
const DEFAULT_SESSION_LIFETIME_MS = 8 * 60 * 60 * 1000;

function sha256(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

function randomToken(): string {
  return randomBytes(32).toString("base64url");
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function validInput(value: unknown, maxLength: number): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= maxLength;
}

/**
 * Authentication orchestration only. Database, Argon2id, distributed rate-limit,
 * and audit adapters are injected. This service fails closed when adapters deny.
 */
export class AuthService {
  private readonly sessionLifetimeMs: number;
  private readonly now: () => Date;

  constructor(private readonly options: AuthServiceOptions) {
    this.sessionLifetimeMs = options.sessionLifetimeMs ?? DEFAULT_SESSION_LIFETIME_MS;
    this.now = options.now ?? (() => new Date());

    if (!Number.isSafeInteger(this.sessionLifetimeMs) ||
        this.sessionLifetimeMs < 5 * 60 * 1000 ||
        this.sessionLifetimeMs > 24 * 60 * 60 * 1000) {
      throw new Error("Session lifetime must be between 5 minutes and 24 hours");
    }
    if (!options.passwords.dummyHash.startsWith("$argon2id$")) {
      throw new Error("Password adapter must provide an Argon2id dummy hash");
    }
  }

  async login(input: {
    email: unknown;
    password: unknown;
    sourceAddress: unknown;
    correlationId: string;
  }): Promise<LoginResult> {
    if (!validInput(input.email, 320) ||
        !validInput(input.password, 1024) ||
        !validInput(input.sourceAddress, 128)) {
      return { ok: false, reason: "INVALID_CREDENTIALS" };
    }

    const email = normalizeEmail(input.email);
    const sourceAddress = input.sourceAddress;

    if (!await this.options.rateLimiter.allow(email, sourceAddress)) {
      await this.options.audit.denied({
        normalizedEmail: email,
        sourceAddress,
        reason: "RATE_LIMITED",
        correlationId: input.correlationId,
      });
      return { ok: false, reason: "RATE_LIMITED" };
    }

    const user = await this.options.repository.findUserByNormalizedEmail(email);
    const hash = user?.passwordHash ?? this.options.passwords.dummyHash;
    const passwordMatches = await this.options.passwords.verify(hash, input.password);

    if (!user || !passwordMatches) {
      await this.options.audit.denied({
        normalizedEmail: email,
        sourceAddress,
        reason: "INVALID_CREDENTIALS",
        correlationId: input.correlationId,
      });
      return { ok: false, reason: "INVALID_CREDENTIALS" };
    }

    if (user.status !== "ACTIVE") {
      await this.options.audit.denied({
        normalizedEmail: email,
        sourceAddress,
        reason: "ACCOUNT_INACTIVE",
        correlationId: input.correlationId,
      });
      return { ok: false, reason: "INVALID_CREDENTIALS" };
    }

    const sessionToken = randomToken();
    const csrfToken = randomToken();
    const expiresAt = new Date(this.now().getTime() + this.sessionLifetimeMs);

    await this.options.repository.createSessionWithAudit({
      userId: user.userId,
      tokenHash: sha256(sessionToken),
      csrfSecretHash: sha256(csrfToken),
      expiresAt,
      correlationId: input.correlationId,
    });

    return {
      ok: true,
      sessionToken,
      csrfToken,
      expiresAt,
      user: { userId: user.userId, email: user.email },
    };
  }

  async authenticateSession(rawToken: unknown): Promise<{
    userId: string;
    sessionId: string;
    expiresAt: Date;
  } | null> {
    if (!validInput(rawToken, 128) || !TOKEN_PATTERN.test(rawToken)) return null;

    const record = await this.options.repository.findSessionByTokenHash(sha256(rawToken));
    if (!record ||
        record.session.revokedAt !== null ||
        record.userStatus !== "ACTIVE" ||
        record.session.expiresAt.getTime() <= this.now().getTime()) {
      return null;
    }

    return {
      userId: record.session.userId,
      sessionId: record.session.sessionId,
      expiresAt: record.session.expiresAt,
    };
  }

  async verifyCsrfToken(rawSessionToken: unknown, candidate: unknown): Promise<boolean> {
    if (!validInput(rawSessionToken, 128) || !TOKEN_PATTERN.test(rawSessionToken) ||
        !validInput(candidate, 128) || !TOKEN_PATTERN.test(candidate)) return false;
    const record = await this.options.repository.findSessionByTokenHash(sha256(rawSessionToken));
    if (!record || record.session.revokedAt !== null ||
        record.userStatus !== "ACTIVE" ||
        record.session.expiresAt.getTime() <= this.now().getTime()) return false;
    const expected = record.session.csrfSecretHash;
    const actual = sha256(candidate);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  }

  async revokeSession(rawToken: unknown, correlationId: string): Promise<boolean> {
    if (!validInput(rawToken, 128) || !TOKEN_PATTERN.test(rawToken)) return false;

    const record = await this.options.repository.findSessionByTokenHash(sha256(rawToken));
    if (!record || record.session.revokedAt !== null) return false;

    await this.options.repository.revokeSessionWithAudit(
      record.session.sessionId,
      correlationId,
    );
    return true;
  }
}
