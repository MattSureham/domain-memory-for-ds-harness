import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { estimate } from '../domain/computing-center/estimate.ts';

test('accepted synthetic oracle uses whole-server power and separate other IT load', () => {
  assert.deepEqual(estimate({ serverCount: 8, wholeServerPowerKw: 7, otherItLoadKw: 4, pue: 1.25, operatingHours: 1000 }),
    { status: 'incomplete', missing: ['designCapacityFactor'], itLoadKw: 60, facilityLoadKw: 75, energyKwh: 75000, designCapacityKw: null });
});

test('missing inputs remain explicit and never receive a guessed default', () => {
  assert.deepEqual(estimate({ serverCount: 2, wholeServerPowerKw: 5, otherItLoadKw: 0 }),
    { status: 'incomplete', missing: ['pue', 'operatingHours', 'designCapacityFactor'], itLoadKw: 10, facilityLoadKw: null, energyKwh: null, designCapacityKw: null });
});

test('capacity factor is supplied separately and never inferred from PUE', () => {
  assert.equal(estimate({ serverCount: 2, wholeServerPowerKw: 5, otherItLoadKw: 0, pue: 1.2, operatingHours: 1, designCapacityFactor: 1.5 }).designCapacityKw, 18);
});

test('rejects invalid numbers and overflow', () => {
  for (const input of [{ serverCount: 1.5 }, { serverCount: -1 }, { pue: 0.9 }, { pue: NaN }, { operatingHours: Infinity }, {designCapacityFactor: 0.5}, {serverCount: 2, wholeServerPowerKw: Number.MAX_VALUE, otherItLoadKw: 0}]) {
    assert.throws(() => estimate(input), RangeError);
  }
});

test('rejects unknown fields and units', () => {
  assert.throws(() => estimate({ wholeServerPowerW: 7000 } as never), TypeError);
});
