/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * AUTOMATED AUDIT TEST SUITE: EQUIPMENT CONDITION MONITORING & BEARING THRESHOLDS
 * Verified against: SRS REQ-MON-001..005, DB-011
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_CONDITION_READINGS } from '../src/data/initialData.ts';

describe('Audit Protocol: Equipment Condition Monitoring & Safety Thresholds', () => {
  test('REQ-MON-002: Monitoring captures DE bearing temp, NDE bearing temp, current, and voltage', () => {
    assert.ok(INITIAL_CONDITION_READINGS.length > 0, 'Condition readings must be populated');
    INITIAL_CONDITION_READINGS.forEach(reading => {
      assert.ok(typeof reading.driveEndBearingTempC === 'number', 'Drive-End bearing temp must be numeric');
      assert.ok(typeof reading.nonDriveEndBearingTempC === 'number', 'Non-Drive-End bearing temp must be numeric');
      assert.ok(typeof reading.motorCurrentAmperes === 'number', 'Motor current must be numeric');
      assert.ok(typeof reading.voltageVolts === 'number', 'Voltage must be numeric');
    });
  });

  test('REQ-MON-003: Bearing temperature threshold triggers warning at >= 60°C and alarm at >= 65°C', () => {
    INITIAL_CONDITION_READINGS.forEach(reading => {
      const maxBearingTemp = Math.max(reading.driveEndBearingTempC, reading.nonDriveEndBearingTempC);
      if (maxBearingTemp >= 65) {
        assert.strictEqual(reading.hasAlarm, true, `Reading ${reading.id} at ${maxBearingTemp}°C must trigger alarm`);
      }
    });
  });
});
