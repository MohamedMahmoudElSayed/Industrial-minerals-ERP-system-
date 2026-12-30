import test from "node:test";
import assert from "node:assert/strict";
import { AuthorizationDenied, AuthorizationService, type MembershipRepository } from "../server/auth/authorization-service.ts";

const user = "11111111-1111-4111-8111-111111111111";
const company = "22222222-2222-4222-8222-222222222222";
const plant = "33333333-3333-4333-8333-333333333333";
const repository = (result: { roleCode: string; plantAllowed: boolean } | null): MembershipRepository => ({
  findActiveMembership: async () => result,
});

test("authorizes active company and plant membership for an allowed permission", async () => {
  const service = new AuthorizationService(repository({ roleCode: "PRODUCTION_OPERATOR", plantAllowed: true }));
  const scope = await service.authorize({ authenticatedUserId: user, requestedCompanyId: company, requestedPlantId: plant, permission: "production.record" });
  assert.equal(scope.userId, user);
  assert.equal(scope.companyId, company);
  assert.equal(scope.plantId, plant);
});

test("denies absent company membership", async () => {
  const service = new AuthorizationService(repository(null));
  await assert.rejects(service.authorize({ authenticatedUserId: user, requestedCompanyId: company, permission: "company.read" }), AuthorizationDenied);
});

test("denies absent plant membership", async () => {
  const service = new AuthorizationService(repository({ roleCode: "PRODUCTION_OPERATOR", plantAllowed: false }));
  await assert.rejects(service.authorize({ authenticatedUserId: user, requestedCompanyId: company, requestedPlantId: plant, permission: "production.read" }), AuthorizationDenied);
});

test("denies permissions not granted to the role", async () => {
  const service = new AuthorizationService(repository({ roleCode: "PRODUCTION_OPERATOR", plantAllowed: true }));
  await assert.rejects(service.authorize({ authenticatedUserId: user, requestedCompanyId: company, permission: "qc.release" }), AuthorizationDenied);
});

test("denies unknown roles and malformed scope identifiers", async () => {
  const service = new AuthorizationService(repository({ roleCode: "ROOT", plantAllowed: true }));
  await assert.rejects(service.authorize({ authenticatedUserId: user, requestedCompanyId: company, permission: "company.read" }), AuthorizationDenied);
  await assert.rejects(service.authorize({ authenticatedUserId: "bad", requestedCompanyId: company, permission: "company.read" }), AuthorizationDenied);
});
