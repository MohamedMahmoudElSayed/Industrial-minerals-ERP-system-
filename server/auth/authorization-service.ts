export type Permission =
  | "company.read"
  | "plant.read"
  | "users.manage"
  | "master_data.manage"
  | "production.read"
  | "production.record"
  | "qc.read"
  | "qc.release"
  | "warehouse.read"
  | "warehouse.post"
  | "maintenance.read"
  | "maintenance.manage"
  | "audit.read";

export interface AuthorizedScope {
  userId: string;
  companyId: string;
  plantId: string | null;
  roleCode: string;
  permissions: readonly Permission[];
}

export interface MembershipRepository {
  findActiveCompanyMembership(userId: string, companyId: string): Promise<{
    roleCode: string;
  } | null>;
  hasActivePlantMembership(
    userId: string,
    companyId: string,
    plantId: string,
  ): Promise<boolean>;
}

const ROLE_PERMISSIONS: Readonly<Record<string, readonly Permission[]>> = {
  COMPANY_ADMIN: [
    "company.read", "plant.read", "users.manage", "master_data.manage",
    "production.read", "production.record", "qc.read", "qc.release",
    "warehouse.read", "warehouse.post", "maintenance.read",
    "maintenance.manage", "audit.read",
  ],
  PLANT_MANAGER: [
    "company.read", "plant.read", "master_data.manage", "production.read",
    "production.record", "qc.read", "qc.release", "warehouse.read",
    "warehouse.post", "maintenance.read", "maintenance.manage",
  ],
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
  constructor() {
    super("Access denied");
    this.name = "AuthorizationDenied";
  }
}

/**
 * userId MUST come from a validated server-side session. Scope identifiers
 * are selectors only; no authority is granted until DB membership is verified.
 */
export class AuthorizationService {
  constructor(private readonly memberships: MembershipRepository) {}

  async authorize(input: {
    authenticatedUserId: string;
    requestedCompanyId: string;
    requestedPlantId?: string | null;
    permission: Permission;
  }): Promise<AuthorizedScope> {
    const { authenticatedUserId, requestedCompanyId } = input;
    const plantId = input.requestedPlantId ?? null;
    if (!UUID_PATTERN.test(authenticatedUserId) ||
        !UUID_PATTERN.test(requestedCompanyId) ||
        (plantId !== null && !UUID_PATTERN.test(plantId))) {
      throw new AuthorizationDenied();
    }

    const membership = await this.memberships.findActiveCompanyMembership(
      authenticatedUserId, requestedCompanyId,
    );
    if (!membership) throw new AuthorizationDenied();

    if (plantId !== null && !await this.memberships.hasActivePlantMembership(
      authenticatedUserId, requestedCompanyId, plantId,
    )) {
      throw new AuthorizationDenied();
    }

    // Unknown roles and unknown permissions are denied by default.
    const permissions = ROLE_PERMISSIONS[membership.roleCode] ?? [];
    if (!permissions.includes(input.permission)) throw new AuthorizationDenied();

    return {
      userId: authenticatedUserId,
      companyId: requestedCompanyId,
      plantId,
      roleCode: membership.roleCode,
      permissions,
    };
  }
}
