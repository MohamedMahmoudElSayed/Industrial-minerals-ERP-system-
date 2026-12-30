import type { MembershipRepository, ActiveMembership } from "./authorization-service.ts";
import type { PgClientLike, PgPoolLike } from "./postgres-auth-repository.ts";

export class PostgresMembershipRepository implements MembershipRepository {
  constructor(private readonly pool: PgPoolLike) {}

  async findActiveMembership(
    userId: string,
    companyId: string,
    plantId: string | null,
  ): Promise<ActiveMembership | null> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN READ ONLY");
      await client.query(
        "SELECT set_config('app.user_id', $1, true), set_config('app.company_id', $2, true), set_config('app.plant_id', $3, true)",
        [userId, companyId, plantId ?? ""],
      );
      const result = await client.query<{ role_code: string; plant_allowed: boolean }>(
        `SELECT m.role_code,
                CASE WHEN $3::uuid IS NULL THEN true ELSE EXISTS (
                  SELECT 1
                    FROM app.plant_memberships pm
                    JOIN app.plants p
                      ON p.company_id = pm.company_id AND p.plant_id = pm.plant_id
                   WHERE pm.user_id = $1 AND pm.company_id = $2 AND pm.plant_id = $3
                     AND p.status = 'ACTIVE'
                ) END AS plant_allowed
           FROM app.company_memberships m
           JOIN app.companies c ON c.company_id = m.company_id
          WHERE m.user_id = $1 AND m.company_id = $2
            AND m.status = 'ACTIVE' AND c.status = 'ACTIVE'
          LIMIT 1`,
        [userId, companyId, plantId],
      );
      const row = result.rows[0];
      await client.query("COMMIT");
      return row ? { roleCode: row.role_code, plantAllowed: row.plant_allowed === true } : null;
    } catch (error) {
      try { await client.query("ROLLBACK"); } catch { /* preserve original error */ }
      throw error;
    } finally {
      client.release();
    }
  }
}
