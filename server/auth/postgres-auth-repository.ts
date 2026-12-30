import type {
  AuthAuditSink,
  AuthRepository,
  AuthSessionRecord,
  AuthUserRecord,
  UserStatus,
} from "./auth-service.ts";

export interface PgQueryResult<Row> {
  rows: Row[];
  rowCount: number | null;
}

export interface PgQueryable {
  query<Row = Record<string, unknown>>(
    text: string,
    values?: unknown[],
  ): Promise<PgQueryResult<Row>>;
}

export interface PgClientLike extends PgQueryable {
  release(): void;
}

export interface PgPoolLike extends PgQueryable {
  connect(): Promise<PgClientLike>;
}

interface UserRow {
  user_id: string;
  email: string;
  password_hash: string;
  status: UserStatus;
}

interface SessionRow {
  session_id: string;
  user_id: string;
  token_hash: Buffer;
  csrf_secret_hash: Buffer;
  expires_at: Date | string;
  revoked_at: Date | string | null;
  user_status: UserStatus;
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function assertCorrelationId(value: string): void {
  if (!UUID_PATTERN.test(value)) throw new Error("correlationId must be a UUID");
}

function toDate(value: Date | string | null): Date | null {
  if (value === null) return null;
  return value instanceof Date ? value : new Date(value);
}

async function inTransaction<T>(
  pool: PgPoolLike,
  work: (client: PgClientLike) => Promise<T>,
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch {
      // Preserve the original transaction failure.
    }
    throw error;
  } finally {
    client.release();
  }
}

/**
 * PostgreSQL adapter for the security-foundation migration.
 *
 * It uses parameterized SQL and atomic session/audit transactions. The
 * migration/runtime role grants in docs/security/sec1b-runtime-grants.sql
 * must be applied by a database administrator before this adapter can work.
 */
export class PostgresAuthRepository implements AuthRepository, AuthAuditSink {
  constructor(private readonly pool: PgPoolLike) {}

  async findUserByNormalizedEmail(email: string): Promise<AuthUserRecord | null> {
    const result = await this.pool.query<UserRow>(
      `SELECT user_id, email, password_hash, status
         FROM app.users
        WHERE lower(email) = $1
        LIMIT 1`,
      [email],
    );
    const row = result.rows[0];
    if (!row) return null;
    return {
      userId: row.user_id,
      email: row.email,
      passwordHash: row.password_hash,
      status: row.status,
    };
  }

  async createSessionWithAudit(input: {
    userId: string;
    tokenHash: Buffer;
    csrfSecretHash: Buffer;
    expiresAt: Date;
    correlationId: string;
  }): Promise<void> {
    assertCorrelationId(input.correlationId);
    if (input.tokenHash.length !== 32 || input.csrfSecretHash.length !== 32) {
      throw new Error("Session and CSRF token digests must be SHA-256");
    }

    await inTransaction(this.pool, async (client) => {
      const inserted = await client.query<{ session_id: string }>(
        `INSERT INTO app.auth_sessions
           (user_id, token_hash, csrf_secret_hash, expires_at)
         VALUES ($1, $2, $3, $4)
         RETURNING session_id`,
        [input.userId, input.tokenHash, input.csrfSecretHash, input.expiresAt],
      );
      const sessionId = inserted.rows[0]?.session_id;
      if (!sessionId) throw new Error("Session insert returned no session identifier");

      await client.query(
        `INSERT INTO app.audit_events
           (actor_user_id, action, resource_type, resource_id, outcome,
            correlation_id, source, change_summary)
         VALUES ($1, 'auth.session.created', 'auth_session', $2, 'SUCCESS',
                 $3, 'API', jsonb_build_object('method', 'password'))`,
        [input.userId, sessionId, input.correlationId],
      );
    });
  }

  async findSessionByTokenHash(tokenHash: Buffer): Promise<{
    session: AuthSessionRecord;
    userStatus: UserStatus;
  } | null> {
    const result = await this.pool.query<SessionRow>(
      `SELECT s.session_id, s.user_id, s.token_hash, s.csrf_secret_hash,
              s.expires_at, s.revoked_at, u.status AS user_status
         FROM app.auth_sessions s
         JOIN app.users u ON u.user_id = s.user_id
        WHERE s.token_hash = $1
        LIMIT 1`,
      [tokenHash],
    );
    const row = result.rows[0];
    if (!row) return null;
    const expiresAt = toDate(row.expires_at);
    if (!expiresAt) throw new Error("Session expiry is missing");
    return {
      session: {
        sessionId: row.session_id,
        userId: row.user_id,
        tokenHash: row.token_hash,
        csrfSecretHash: row.csrf_secret_hash,
        expiresAt,
        revokedAt: toDate(row.revoked_at),
      },
      userStatus: row.user_status,
    };
  }

  async revokeSessionWithAudit(sessionId: string, correlationId: string): Promise<void> {
    assertCorrelationId(correlationId);
    await inTransaction(this.pool, async (client) => {
      const updated = await client.query<{ user_id: string }>(
        `UPDATE app.auth_sessions
            SET revoked_at = clock_timestamp()
          WHERE session_id = $1
            AND revoked_at IS NULL
          RETURNING user_id`,
        [sessionId],
      );
      const userId = updated.rows[0]?.user_id;
      if (!userId) throw new Error("Session is missing or already revoked");

      await client.query(
        `INSERT INTO app.audit_events
           (actor_user_id, action, resource_type, resource_id, outcome,
            correlation_id, source, change_summary)
         VALUES ($1, 'auth.session.revoked', 'auth_session', $2, 'SUCCESS',
                 $3, 'API', '{}'::jsonb)`,
        [userId, sessionId, correlationId],
      );
    });
  }

  async denied(input: {
    normalizedEmail: string;
    sourceAddress: string;
    reason: "RATE_LIMITED" | "INVALID_CREDENTIALS" | "ACCOUNT_INACTIVE";
    correlationId: string;
  }): Promise<void> {
    assertCorrelationId(input.correlationId);
    // Do not persist raw email or source address in the audit record.
    await this.pool.query(
      `INSERT INTO app.audit_events
         (action, resource_type, outcome, correlation_id, source, change_summary)
       VALUES ('auth.login.denied', 'user_authentication', 'DENIED',
               $1, 'API', jsonb_build_object('reason', $2))`,
      [input.correlationId, input.reason],
    );
  }
}
