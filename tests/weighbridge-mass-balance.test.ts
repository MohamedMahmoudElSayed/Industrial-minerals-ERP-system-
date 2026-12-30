/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * AUTOMATED AUDIT TEST SUITE: WEIGHBRIDGE & MASS BALANCE CONSERVATION
 * Verified against: SRS REQ-RM-001..010, INT-01, INT-BR-02, POC-INT-02
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_WEIGHBRIDGE_TICKETS, INITIAL_STOCKPILES } from '../src/data/initialData.ts';

describe('Audit Protocol: Weighbridge Law of Mass Conservation & Integration', () => {
  test('REQ-RM-003: Net weight strictly equals Gross minus Tare within 0.01 t tolerance', () => {
    assert.ok(INITIAL_WEIGHBRIDGE_TICKETS.length > 0, 'Weighbridge tickets must be loaded');

    INITIAL_WEIGHBRIDGE_TICKETS.forEach(ticket => {
      assert.ok(ticket.grossWeightTonnes > 0, 'Gross weight must be positive');
      assert.ok(ticket.tareWeightTonnes > 0, 'Tare weight must be positive');
      assert.ok(ticket.grossWeightTonnes > ticket.tareWeightTonnes, 'Gross weight must exceed tare weight');

      const computedNet = ticket.grossWeightTonnes - ticket.tareWeightTonnes;
      const difference = Math.abs(ticket.netWeightTonnes - computedNet);
      assert.ok(
        difference <= 0.01,
        `Ticket ${ticket.ticketNumber} violates mass conservation: Gross (${ticket.grossWeightTonnes}) - Tare (${ticket.tareWeightTonnes}) = ${computedNet.toFixed(2)}, got Net (${ticket.netWeightTonnes})`
      );
    });
  });

  test('INT-BR-02 & POC-INT-02: Ticket numbers must be globally unique (detect duplicates)', () => {
    const ticketNumbers = INITIAL_WEIGHBRIDGE_TICKETS.map(t => t.ticketNumber);
    const uniqueNumbers = new Set(ticketNumbers);
    assert.strictEqual(ticketNumbers.length, uniqueNumbers.size, 'Weighbridge ticket numbers must be strictly unique');
  });

  test('REQ-RM-010: Loader bucket count is distinct from certified weighbridge tonnage', () => {
    INITIAL_STOCKPILES.forEach(stockpile => {
      assert.ok(typeof stockpile.currentWeighbridgeTonnes === 'number', 'Must track certified weighbridge tonnes');
      assert.ok(typeof stockpile.loaderBucketCount === 'number', 'Must track loader bucket count');
      assert.ok(
        stockpile.bucketToTonneFactor >= 2.0 && stockpile.bucketToTonneFactor <= 2.5,
        `Bucket factor ${stockpile.bucketToTonneFactor} must be calibrated between 2.0 and 2.5 t/bucket depending on mineral bulk density`
      );
      assert.ok(
        Math.abs(stockpile.estimatedBucketTonnes - (stockpile.loaderBucketCount * stockpile.bucketToTonneFactor)) < 0.01,
        'Estimated bucket tonnes must equal count * factor within floating point tolerance'
      );
    });
  });
});
