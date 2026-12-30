/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * AUTOMATED AUDIT TEST SUITE: MULTI-TENANT ISOLATION
 * Verified against: SRS REQ-ORG-001..005, DB-AT-01, DB-AT-02, SEC-AT-01
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_COMPANIES, INITIAL_PLANTS, INITIAL_STOCKPILES, INITIAL_PRODUCTION_BATCHES, INITIAL_SILOS } from '../src/data/initialData.ts';

describe('Audit Protocol: Multi-Tenant Data & Plant Isolation', () => {
  test('REQ-ORG-001 & REQ-ORG-002: Group operates multiple companies and plants', () => {
    assert.ok(INITIAL_COMPANIES.length >= 2, 'Must configure at least 2 distinct legal companies');
    const compA = INITIAL_COMPANIES.find(c => c.id === 'COMP_APEX');
    const compB = INITIAL_COMPANIES.find(c => c.id === 'COMP_GULF');
    assert.ok(compA, 'Apex Industrial Minerals Corp must exist');
    assert.ok(compB, 'Gulf Mineral Processing Ltd must exist');

    const apexPlants = INITIAL_PLANTS.filter(p => p.companyId === 'COMP_APEX');
    const gulfPlants = INITIAL_PLANTS.filter(p => p.companyId === 'COMP_GULF');
    assert.ok(apexPlants.length >= 1, 'Apex must operate Plant 01 - Sohar');
    assert.ok(gulfPlants.length >= 1, 'Gulf must operate Plant 02 - Yanbu');
  });

  test('DB-AT-01 & SEC-AT-01: Cross-company inventory records remain strictly partitioned', () => {
    const compAStockpiles = INITIAL_STOCKPILES.filter(s => s.plantId === 'PLANT_SOHAR_01');
    assert.ok(compAStockpiles.length > 0, 'Sohar stockpiles must be populated');
    compAStockpiles.forEach(s => {
      assert.strictEqual(s.plantId, 'PLANT_SOHAR_01', 'Stockpile must belong strictly to Sohar plant');
      assert.strictEqual(s.companyId, 'COMP_APEX', 'Stockpile must belong strictly to Apex company');
    });

    INITIAL_SILOS.forEach(s => {
      assert.ok(s.plantId, 'Every silo must carry explicit plant ownership');
      assert.strictEqual(s.plantId, 'PLANT_SOHAR_01', 'Baseline silos belong strictly to PLANT_SOHAR_01');
    });
  });

  test('REQ-ORG-004: Production batch records enforce company and plant ownership metadata', () => {
    INITIAL_PRODUCTION_BATCHES.forEach(batch => {
      assert.ok(batch.companyId, `Batch ${batch.batchNumber} missing companyId`);
      assert.ok(batch.plantId, `Batch ${batch.batchNumber} missing plantId`);
      assert.strictEqual(batch.companyId, 'COMP_APEX', 'Baseline batches must belong to COMP_APEX');
      assert.strictEqual(batch.plantId, 'PLANT_SOHAR_01', 'Baseline batches must belong to PLANT_SOHAR_01');
    });
  });
});
