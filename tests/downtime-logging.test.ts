/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * AUTOMATED AUDIT TEST SUITE: DOWNTIME LOGGING & 15 SRS STANDARD CODES
 * Verified against: SRS REQ-SHF-001..009, REQ-PRD-006, POC-PRD-06
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { STANDARD_DOWNTIME_CODES, INITIAL_DOWNTIME_RECORDS, STANDARD_SHIFTS } from '../src/data/initialData.ts';

describe('Audit Protocol: Standard Downtime Logging & Continuous Shift Attribution', () => {
  test('REQ-SHF-008: Exact 15 standard downtime codes configured across 6 categories (A through F)', () => {
    assert.strictEqual(STANDARD_DOWNTIME_CODES.length, 15, 'Must configure exactly 15 standard downtime codes');

    const expectedCodes = [
      'A001', 'A002',
      'B001', 'B002', 'B003',
      'C001', 'C002', 'C003',
      'D001', 'D002',
      'E001', 'E002',
      'F001', 'F002', 'F003'
    ];

    const actualCodes = STANDARD_DOWNTIME_CODES.map(c => c.code);
    expectedCodes.forEach(code => {
      assert.ok(actualCodes.includes(code), `Missing required standard code: ${code}`);
    });
  });

  test('REQ-SHF-001 & REQ-SHF-003: Three continuous 8-hour production shifts configured for 24/7/365 operations', () => {
    assert.strictEqual(STANDARD_SHIFTS.length, 3, 'Must support exactly 3 daily production shifts');
    const s1 = STANDARD_SHIFTS.find(s => s.id === 'S1');
    const s2 = STANDARD_SHIFTS.find(s => s.id === 'S2');
    const s3 = STANDARD_SHIFTS.find(s => s.id === 'S3');

    assert.ok(s1 && s2 && s3, 'Shifts S1, S2, and S3 must be defined');
    assert.strictEqual(s1.timeRange, '06:00–14:00');
    assert.strictEqual(s2.timeRange, '14:00–22:00');
    assert.strictEqual(s3.timeRange, '22:00–06:00 next day');
    assert.strictEqual(s3.isOvernight, true, 'Shift S3 must be marked overnight');
  });

  test('Downtime mathematical invariant: duration = to - from with overnight shift wrap-around', () => {
    INITIAL_DOWNTIME_RECORDS.forEach(rec => {
      assert.ok(rec.date, `Downtime ${rec.id} must have date`);
      assert.ok(rec.timeFrom, `Downtime ${rec.id} must have timeFrom`);
      assert.ok(rec.timeTo, `Downtime ${rec.id} must have timeTo`);

      const [fH, fM] = rec.timeFrom.split(':').map(Number);
      const [tH, tM] = rec.timeTo.split(':').map(Number);
      let expectedMinutes = (tH * 60 + tM) - (fH * 60 + fM);
      if (expectedMinutes <= 0) expectedMinutes += 24 * 60; // Overnight wrap-around

      assert.strictEqual(
        rec.durationMinutes,
        expectedMinutes,
        `Record ${rec.recordNumber}: durationMinutes (${rec.durationMinutes}) does not match to-from difference (${expectedMinutes})`
      );
    });
  });
});
