export type Permission =
  | "company.read" | "plant.read" | "users.manage" | "master_data.manage"
  | "production.read" | "production.record" | "qc.read" | "qc.release"
  | "warehouse.read" | "warehouse.post" | "maintenance.read"
  | "maintenance.manage" | "audit.read";

export interface AuthorizedScope {
  userId: string;
  companyId: string;
  plantId: string | null;
  roleCode: string;
  permissions: readonly Permission[];
}

export interface ActiveMembership {
  roleCode: string;
  plantAllowed: boolean;
}

export interface MembershipRepository {
  /** Company and optional plant membership are resolved in one DB transaction. */
  findActiveMembership(
    userId: string, companyId: string, plantId: string | null,
  ): Promise<ActiveMembership | null>;
}

const ROLE_PERMISSIONS: Readonly<Record<string, readonly Permission[]>> = {
  COMPANY_ADMIN: ["company.read", "plant.read", "users.manage", "master_data.manage", "production.read", "production.record", "qc.read", "qc.release", "warehouse.read", "warehouse.post", "maintenance.read", "maintenance.manage", "audit.read"],
  PLANT_MANAGER: ["company.read", "plant.read", "master_data.manage", "production.read", "production.record", "qc.read", "qc.release", "warehouse.read", "warehouse.post", "maintenance.read", "maintenance.manage"],
  PRODUCTION_OPERATOR: ["plant.read", "production.read", "production.record"],
  QC_INSPECTOR: ["plant.read", "qc.read"],
  QC_MANAGER: ["plant.read", "qc.read", "qc.release"],
  WAREHOUSE_OPERATOR: ["plant.read", "warehouse.read", "warehouse.post"],
  MAINTENANCE_ENGINEER: ["plant.read", "maintenance.read", "maintenance.manage"],
  AUDITOR: ["company.read", "plant.read", "audit.read"],
};
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export class AuthorizationDenied extends Error {
  readonly code = "AUTHORIZATION_DENIED";
  constructor() { super("Access denied"); this.name = "AuthorizationDenied"; }
}

/** authenticatedUserId MUST come from a validated server-side session. */
export class AuthorizationService {
  constructor(private readonly memberships: MembershipRepository) {}

  async authorize(input: {
    authenticatedUserId: string;
    requestedCompanyId: string;
    requestedPlantId?: string | null;
    permission: Permission;
  }): Promise<AuthorizedScope> {
    const userId = input.authenticatedUserId;
    const companyId = input.requestedCompanyId;
    const plantId = input.requestedPlantId ?? null;
    if (!UUID_PATTERN.test(userId) || !UUID_PATTERN.test(companyId) ||
        (plantId !== null && !UUID_PATTERN.test(plantId))) {
      throw new AuthorizationDenied();
    }
    const membership = await this.memberships.findActiveMembership(userId, companyId, plantId);
    if (!membership || !membership.plantAllowed) throw new AuthorizationDenied();
    const permissions = ROLE_PERMISSIONS[membership.roleCode] ?? [];
    if (!permissions.includes(input.permission)) throw new AuthorizationDenied();
    return { userId, companyId, plantId, roleCode: membership.roleCode, permissions };
  }
}
