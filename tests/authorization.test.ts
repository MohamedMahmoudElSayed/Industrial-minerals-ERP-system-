import test from "node:test";
import assert from "node:assert/strict";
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
    findActiveCompanyMembership: async () => ({ roleCode: "PRODUCTION_OPERATOR" }),
    hasActivePlantMembership: async () => true,
    ...overrides,
  };
}

test("authorizes active company and plant member for allowed permission", async () => {
  const service = new AuthorizationService(repository());
  const scope = await service.authorize({
    authenticatedUserId: user, requestedCompanyId: company,
    requestedPlantId: plant, permission: "production.record",
  });
  assert.equal(scope.userId, user);
  assert.equal(scope.companyId, company);
  assert.equal(scope.plantId, plant);
  assert.equal(scope.roleCode, "PRODUCTION_OPERATOR");
});

test("denies user without active company membership", async () => {
  const service = new AuthorizationService(repository({
    findActiveCompanyMembership: async () => null,
  }));
  await assert.rejects(service.authorize({
    authenticatedUserId: user, requestedCompanyId: company,
    permission: "company.read",
  }), AuthorizationDenied);
});

test("denies plant outside user's plant memberships", async () => {
  const service = new AuthorizationService(repository({
    hasActivePlantMembership: async () => false,
  }));
  await assert.rejects(service.authorize({
    authenticatedUserId: user, requestedCompanyId: company,
    requestedPlantId: plant, permission: "production.read",
  }), AuthorizationDenied);
});

test("denies permission not granted to role", async () => {
  const service = new AuthorizationService(repository());
  await assert.rejects(service.authorize({
    authenticatedUserId: user, requestedCompanyId: company,
    permission: "qc.release",
  }), AuthorizationDenied);
});

test("denies unknown roles and malformed scope identifiers", async () => {
  const unknownRole = new AuthorizationService(repository({
    findActiveCompanyMembership: async () => ({ roleCode: "ROOT" }),
  }));
  await assert.rejects(unknownRole.authorize({
    authenticatedUserId: user, requestedCompanyId: company,
    permission: "company.read",
  }), AuthorizationDenied);

  const service = new AuthorizationService(repository());
  await assert.rejects(service.authorize({
    authenticatedUserId: "not-a-uuid", requestedCompanyId: company,
    permission: "company.read",
  }), AuthorizationDenied);
});
