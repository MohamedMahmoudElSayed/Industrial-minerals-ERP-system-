/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * AUTOMATED AUDIT TEST SUITE: PRODUCTION & MASS RECONCILIATION
 * Verified against: SRS REQ-PRD-001..021, DB-006, DB-011, POC-PRD-05
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_PRODUCTION_LINES, INITIAL_PRODUCTION_BATCHES, INITIAL_SILOS } from '../src/data/initialData.ts';

describe('Audit Protocol: Production Milling Lines & Silo Mass Reconciliation', () => {
  test('REQ-PRD-001 & REQ-PRD-010: Five independent production milling lines configured', () => {
    assert.strictEqual(INITIAL_PRODUCTION_LINES.length, 5, 'Must configure exactly 5 production lines');

    const crusher = INITIAL_PRODUCTION_LINES.find(l => l.id === 'LINE_CRUSHER');
    const raymond = INITIAL_PRODUCTION_LINES.find(l => l.id === 'LINE_RAYMOND');
    const vertical = INITIAL_PRODUCTION_LINES.find(l => l.id === 'LINE_VERTICAL');
    const ball = INITIAL_PRODUCTION_LINES.find(l => l.id === 'LINE_BALL');
    const coating = INITIAL_PRODUCTION_LINES.find(l => l.id === 'LINE_COATING');

    assert.ok(crusher && raymond && vertical && ball && coating, 'All 5 named lines must exist');
    assert.strictEqual(crusher.ratedCapacityTonnesPerHour, 15, 'Crusher capacity must be 15 t/h');
    assert.strictEqual(raymond.ratedCapacityTonnesPerHour, 5, 'Raymond capacity must be 5 t/h');
    assert.strictEqual(raymond.ratedPowerKw, 120, 'Raymond power must be 120 kW');
    assert.strictEqual(vertical.ratedPowerKw, 200, 'Vertical mill power must be 200 kW');
    assert.strictEqual(ball.ratedPowerKw, 450, 'Ball mill power must be 450 kW');
    assert.strictEqual(coating.ratedPowerKw, 100, 'Coating mill power must be 100 kW');
  });

  test('REQ-PRD-008 & POC-PRD-05: Actual packed sack output distinguished from calculated mill output', () => {
    INITIAL_PRODUCTION_BATCHES.forEach(batch => {
      // Calculate packed tonnes from physical sacks: 25kg, 50kg, 1250kg
      const expectedPacked = Number(
        ((batch.actualPackedBags25kg * 25 + batch.actualPackedBags50kg * 50 + batch.actualPackedJumbos1250kg * 1250) / 1000).toFixed(2)
      );

      assert.strictEqual(
        batch.actualPackedTonnes,
        expectedPacked,
        `Batch ${batch.batchNumber}: actualPackedTonnes (${batch.actualPackedTonnes}) must strictly equal sum of sacks (${expectedPacked})`
      );

      // Verify calculated mill output is distinguished
      assert.ok(typeof batch.calculatedMillTonnes === 'number', 'Must retain calculated mill tonnage');
      assert.ok(typeof batch.millRunHours === 'number', 'Must retain mill operating hours');
    });
  });

  test('REQ-PRD-021: Process silos (8) and the 8 storage silos (50t each) remain distinct', () => {
    const storageSilos = INITIAL_SILOS.filter(s => s.siloType === 'Storage');
    const processSilos = INITIAL_SILOS.filter(s => s.siloType === 'Process');

    assert.strictEqual(storageSilos.length, 8, 'Must configure exactly 8 separate storage silos');
    assert.strictEqual(processSilos.length, 8, 'Must configure exactly 8 process silos (Crusher:1, Raymond:2, Vertical:2, Coating:1, Ball:2)');

    storageSilos.forEach(s => {
      assert.strictEqual(s.capacityTonnes, 50, 'Each storage silo must have nominal capacity of 50 tonnes');
    });
  });
});
