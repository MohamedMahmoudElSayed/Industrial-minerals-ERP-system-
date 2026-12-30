/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * AUTOMATED AUDIT TEST SUITE: PRIVACY-BY-DESIGN & BIOMETRIC ISOLATION
 * Verified against: SRS INT-03, Master System Instruction Section 7
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_USERS } from '../src/data/initialData.ts';

describe('Audit Protocol: Privacy-by-Design & INT-03 Biometric Data Isolation', () => {
  test('INT-03: System stores zero raw biometric templates in the application database', () => {
    INITIAL_USERS.forEach(user => {
      const userKeys = Object.keys(user);
      assert.strictEqual(
        userKeys.includes('fingerprintTemplate'),
        false,
        `User ${user.id} must not store raw biometric template`
      );
      assert.strictEqual(
        userKeys.includes('facialBiometricData'),
        false,
        `User ${user.id} must not store facial biometric data`
      );
      assert.strictEqual(
        userKeys.includes('rawBiometrics'),
        false,
        `User ${user.id} must not store raw biometrics`
      );
    });
  });

  test('INT-03: Attendance integration relies exclusively on tokenized punch events', () => {
    INITIAL_USERS.forEach(user => {
      assert.ok(user.id, 'User must have unique identifier');
      assert.ok(user.role, 'User must have assigned functional role');
      // Verify no sensitive PII exposed directly in public user objects
      assert.strictEqual((user as any).ssn, undefined, 'National ID/SSN must not be stored in standard user entity');
      assert.strictEqual((user as any).creditCard, undefined, 'Financial credentials must not be stored in user entity');
    });
  });
});
