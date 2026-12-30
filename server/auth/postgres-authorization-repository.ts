import type { MembershipRepository } from "./authorization-service.ts";
import type { PgClientLike, PgPoolLike } from "./postgres-auth-repository.ts";

async function withScope<T>(
  pool: PgPoolLike,
  userId: string,
  companyId: string,
  plantId: string | null,
  work: (client: PgClientLike) => Promise<T>,
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN READ ONLY");
    await client.query(
      "SELECT set_config('app.user_id', $1, true), set_config('app.company_id', $2, true), set_config('app.plant_id', $3, true)",
      [userId, companyId, plantId ?? ""],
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

/**
 * Membership reads run in a short read-only transaction with transaction-local
 * identity and tenant selectors. RLS still filters the requested user's rows;
 * this adapter does not use a BYPASSRLS role or trust browser-supplied roles.
 */
export class PostgresMembershipRepository implements MembershipRepository {
  constructor(private readonly pool: PgPoolLike) {}

  async findActiveCompanyMembership(
    userId: string,
    companyId: string,
  ): Promise<{ roleCode: string } | null> {
    return withScope(this.pool, userId, companyId, null, async (client) => {
      const result = await client.query<{ role_code: string }>(
        `SELECT m.role_code
           FROM app.company_memberships m
           JOIN app.companies c ON c.company_id = m.company_id
          WHERE m.user_id = $1 AND m.company_id = $2
            AND m.status = 'ACTIVE' AND c.status = 'ACTIVE'
          LIMIT 1`,
        [userId, companyId],
      );
      const row = result.rows[0];
      return row ? { roleCode: row.role_code } : null;
    });
  }

  async hasActivePlantMembership(
    userId: string,
    companyId: string,
    plantId: string,
  ): Promise<boolean> {
    return withScope(this.pool, userId, companyId, plantId, async (client) => {
      const result = await client.query<{ allowed: boolean }>(
        `SELECT EXISTS (
           SELECT 1
             FROM app.plant_memberships pm
             JOIN app.plants p
               ON p.company_id = pm.company_id AND p.plant_id = pm.plant_id
            WHERE pm.user_id = $1 AND pm.company_id = $2 AND pm.plant_id = $3
              AND p.status = 'ACTIVE'
         ) AS allowed`,
        [userId, companyId, plantId],
      );
      return result.rows[0]?.allowed === true;
    });
  }
}
