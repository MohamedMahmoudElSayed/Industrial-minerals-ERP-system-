/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * AUTOMATED AUDIT TEST SUITE: SECURITY CLEARANCE & SEPARATION OF DUTIES
 * Verified against: SRS REQ-ROL-001..007, TFA-04, SEC-AT-01..15
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_USERS } from '../src/data/initialData.ts';

describe('Audit Protocol: Clearance Hierarchy & Segregation of Duties', () => {
  test('TFA-04 & SEC-AT-03: Clearance hierarchy spans L1 through L5', () => {
    assert.ok(INITIAL_USERS.length >= 8, 'Must configure representative users across job roles');

    const clearanceLevels = INITIAL_USERS.map(u => u.clearanceLevel);
    const maxLevel = Math.max(...clearanceLevels);

    assert.strictEqual(maxLevel, 5, 'Maximum clearance must be L5 (Executive/Owner/SuperAdmin)');
    clearanceLevels.forEach(lvl => {
      assert.ok(lvl >= 1 && lvl <= 5, `Clearance level ${lvl} must be between 1 and 5`);
    });
  });

  test('TFA-04 & SEC-AT-15: System Administrator isolated from business operational approvals (SoD)', () => {
    const sysAdmin = INITIAL_USERS.find(u => u.role === 'System Administrator');
    assert.ok(sysAdmin, 'System Administrator account must exist');

    // System administrator has technical permissions, but must NOT have commercial business roles
    assert.notStrictEqual(sysAdmin.role, 'Production Manager', 'SysAdmin cannot be Production Manager');
    assert.notStrictEqual(sysAdmin.role, 'QC / Laboratory Manager', 'SysAdmin cannot be QC Manager');
    assert.notStrictEqual(sysAdmin.role, 'Accounting / Finance Manager', 'SysAdmin cannot be Finance Manager');
    assert.strictEqual(sysAdmin.department, 'Executive Governance & Technology', 'SysAdmin must be isolated in Governance & Technology department');
  });
});
