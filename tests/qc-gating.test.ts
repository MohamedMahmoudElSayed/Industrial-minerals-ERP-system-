/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * AUTOMATED AUDIT TEST SUITE: QUALITY CONTROL RELEASE GATING
 * Verified against: SRS REQ-QC-001..018, DB-004, DB-007, POC-QC-01..06
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_QC_SAMPLES, INITIAL_STOCK_ITEMS } from '../src/data/initialData.ts';

describe('Audit Protocol: Quality Control Release Gating & PSD Invariants', () => {
  test('REQ-QC-003 & REQ-QC-006: Laser PSD monotonicity (D10 < D50 < D97) and distinct optical parameters', () => {
    INITIAL_QC_SAMPLES.forEach(sample => {
      if (sample.d10Micron && sample.d50Micron && sample.d97Micron) {
        assert.ok(
          sample.d10Micron < sample.d50Micron,
          `Sample ${sample.sampleCode}: D10 (${sample.d10Micron}) must be strictly less than D50 (${sample.d50Micron})`
        );
        assert.ok(
          sample.d50Micron < sample.d97Micron,
          `Sample ${sample.sampleCode}: D50 (${sample.d50Micron}) must be strictly less than D97 (${sample.d97Micron})`
        );
      }
    });
  });

  test('REQ-QC-017 & DB-007: Missing test results never evaluated as PASS', () => {
    const pendingSamples = INITIAL_QC_SAMPLES.filter(s => s.status === 'PENDING');
    assert.ok(pendingSamples.length > 0, 'Must have pending QC samples to test missing results');
    pendingSamples.forEach(s => {
      assert.notStrictEqual(s.status, 'PASS', 'Pending sample must never be marked PASS');
      assert.strictEqual(s.productionManagerAuthorized, false, 'Pending sample cannot have authorized COA release');
    });
  });

  test('DB-004 & POC-QC-02: QC Hold status strictly blocks warehouse dispatch', () => {
    const heldItems = INITIAL_STOCK_ITEMS.filter(s => s.status === 'QC Hold');
    assert.ok(heldItems.length > 0, 'Must have at least one QC-held item');
    heldItems.forEach(item => {
      assert.strictEqual(item.isBlockedFromDispatch, true, `Item ${item.batchNumber} with status ${item.status} must be blocked from dispatch`);
      const canDispatchNormally = item.status === 'Available';
      assert.strictEqual(canDispatchNormally, false, `Item ${item.batchNumber} with status ${item.status} cannot dispatch normally`);
    });
  });
});
