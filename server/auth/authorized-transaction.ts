import type { AuthorizedScope } from "./authorization-service.ts";
import type { PgClientLike, PgPoolLike } from "./postgres-auth-repository.ts";

/**
 * Execute a domain operation in the same PostgreSQL transaction that carries
 * the server-authorized tenant context. The scope must come from
 * AuthorizationService, never from request JSON or browser claims.
 */
export async function withAuthorizedTransaction<T>(
  pool: PgPoolLike,
  scope: AuthorizedScope,
  work: (client: PgClientLike) => Promise<T>,
): Promise<T> {
  if (!scope.userId || !scope.companyId) {
    throw new Error("A server-authorized user and company scope are required");
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      "SELECT set_config('app.user_id', $1, true), set_config('app.company_id', $2, true), set_config('app.plant_id', $3, true)",
      [scope.userId, scope.companyId, scope.plantId ?? ""],
    );
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    try { await client.query("ROLLBACK"); } catch { /* preserve original error */ }
    throw error;
  } finally {
    client.release();
  }
}
