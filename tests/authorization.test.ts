import { describe, expect, it, vi } from "vitest";
import {
  AuthorizationDenied,
  AuthorizationService,
  type MembershipRepository,
} from "../server/auth/authorization-service.ts";

const user = "11111111-1111-4111-8111-111111111111";
const company = "22222222-2222-4222-8222-222222222222";
const plant = "33333333-3333-4333-8333-333333333333";

function repository(overrides: Partial<MembershipRepository> = {}): MembershipRepository {
  return {
    findActiveCompanyMembership: vi.fn().mockResolvedValue({ roleCode: "PRODUCTION_OPERATOR" }),
    hasActivePlantMembership: vi.fn().mockResolvedValue(true),
    ...overrides,
  };
}

describe("AuthorizationService", () => {
  it("authorizes an active company and plant member for an allowed permission", async () => {
    const repo = repository();
    const service = new AuthorizationService(repo);
    const scope = await service.authorize({
      authenticatedUserId: user, requestedCompanyId: company,
      requestedPlantId: plant, permission: "production.record",
    });
    expect(scope.userId).toBe(user);
    expect(scope.companyId).toBe(company);
    expect(scope.plantId).toBe(plant);
    expect(scope.roleCode).toBe("PRODUCTION_OPERATOR");
  });

  it("denies a user without active company membership", async () => {
    const service = new AuthorizationService(repository({
      findActiveCompanyMembership: vi.fn().mockResolvedValue(null),
    }));
    await expect(service.authorize({
      authenticatedUserId: user, requestedCompanyId: company,
      permission: "company.read",
    })).rejects.toBeInstanceOf(AuthorizationDenied);
  });

  it("denies a plant outside the user's plant memberships", async () => {
    const service = new AuthorizationService(repository({
      hasActivePlantMembership: vi.fn().mockResolvedValue(false),
    }));
    await expect(service.authorize({
      authenticatedUserId: user, requestedCompanyId: company,
      requestedPlantId: plant, permission: "production.read",
    })).rejects.toBeInstanceOf(AuthorizationDenied);
  });

  it("denies permissions not granted to the role", async () => {
    const service = new AuthorizationService(repository());
    await expect(service.authorize({
      authenticatedUserId: user, requestedCompanyId: company,
      permission: "qc.release",
    })).rejects.toBeInstanceOf(AuthorizationDenied);
  });

  it("denies unknown roles and malformed scope identifiers", async () => {
    const unknownRole = new AuthorizationService(repository({
      findActiveCompanyMembership: vi.fn().mockResolvedValue({ roleCode: "ROOT" }),
    }));
    await expect(unknownRole.authorize({
      authenticatedUserId: user, requestedCompanyId: company,
      permission: "company.read",
    })).rejects.toBeInstanceOf(AuthorizationDenied);

    const service = new AuthorizationService(repository());
    await expect(service.authorize({
      authenticatedUserId: "not-a-uuid", requestedCompanyId: company,
      permission: "company.read",
    })).rejects.toBeInstanceOf(AuthorizationDenied);
  });
});
