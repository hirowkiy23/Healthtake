import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  nextSimulatedStatus,
  needsDriverForNextStep,
  statusAfterDriverAccept,
  simulatedDriverPosition,
  etaMinutesForStatus,
  DISPATCHABLE_STATUSES,
} from './orderWorkflow.js';

describe('nextSimulatedStatus', () => {
  it('walks the full happy-path lifecycle one step at a time', () => {
    const expected: Array<[string, string]> = [
      ['pending', 'accepted'],
      ['accepted', 'preparing'],
      ['preparing', 'ready_for_pickup'],
      ['ready_for_pickup', 'driver_assigned'],
      ['finding_driver', 'driver_assigned'],
      ['driver_assigned', 'arrived_at_restaurant'],
      ['arrived_at_restaurant', 'picked_up'],
      ['picked_up', 'on_the_way'],
      ['on_the_way', 'arrived'],
      ['arrived', 'delivered'],
    ];
    for (const [from, to] of expected) {
      assert.equal(nextSimulatedStatus(from), to, `${from} -> ${to}`);
    }
  });

  it('returns null for terminal or unknown statuses', () => {
    for (const status of ['delivered', 'rejected', 'cancelled', 'refunded', 'delivery_failed', 'bogus']) {
      assert.equal(nextSimulatedStatus(status), null, status);
    }
  });
});

describe('needsDriverForNextStep', () => {
  it('is true only when the next step assigns a driver', () => {
    assert.equal(needsDriverForNextStep('ready_for_pickup'), true);
    assert.equal(needsDriverForNextStep('finding_driver'), true);
    assert.equal(needsDriverForNextStep('preparing'), false);
    assert.equal(needsDriverForNextStep('driver_assigned'), false);
  });
});

describe('statusAfterDriverAccept', () => {
  it('keeps the kitchen status while the restaurant is still working', () => {
    assert.equal(statusAfterDriverAccept('pending'), 'pending');
    assert.equal(statusAfterDriverAccept('accepted'), 'accepted');
    assert.equal(statusAfterDriverAccept('preparing'), 'preparing');
  });

  it('moves ready orders straight to driver_assigned', () => {
    assert.equal(statusAfterDriverAccept('ready_for_pickup'), 'driver_assigned');
    assert.equal(statusAfterDriverAccept('finding_driver'), 'driver_assigned');
  });

  it('returns null when the order can no longer take a driver', () => {
    assert.equal(statusAfterDriverAccept('delivered'), null);
    assert.equal(statusAfterDriverAccept('cancelled'), null);
    assert.equal(statusAfterDriverAccept('picked_up'), null);
  });
});

describe('DISPATCHABLE_STATUSES', () => {
  it('lets drivers be offered a job from checkout until a driver is assigned', () => {
    assert.deepEqual(
      [...DISPATCHABLE_STATUSES].sort(),
      ['accepted', 'finding_driver', 'pending', 'preparing', 'ready_for_pickup'].sort(),
    );
  });
});

describe('simulatedDriverPosition', () => {
  const restaurant = { latitude: -6.25, longitude: 106.6 };
  const destination = { latitude: -6.27, longitude: 106.64 };

  it('parks the driver at the restaurant while collecting the order', () => {
    assert.deepEqual(simulatedDriverPosition('arrived_at_restaurant', restaurant, destination), restaurant);
    assert.deepEqual(simulatedDriverPosition('picked_up', restaurant, destination), restaurant);
  });

  it('moves the driver half-way while on the way', () => {
    const pos = simulatedDriverPosition('on_the_way', restaurant, destination);
    assert.ok(pos);
    assert.ok(Math.abs(pos.latitude - -6.26) < 1e-9);
    assert.ok(Math.abs(pos.longitude - 106.62) < 1e-9);
  });

  it('puts the driver at the customer on arrival', () => {
    assert.deepEqual(simulatedDriverPosition('arrived', restaurant, destination), destination);
  });

  it('falls back to a point near the restaurant when the customer has no coordinates', () => {
    const pos = simulatedDriverPosition('arrived', restaurant, null);
    assert.ok(pos);
    assert.notDeepEqual(pos, restaurant);
  });

  it('returns null when the restaurant location is unknown or status has no movement', () => {
    assert.equal(simulatedDriverPosition('on_the_way', null, destination), null);
    assert.equal(simulatedDriverPosition('preparing', restaurant, destination), null);
  });
});

describe('etaMinutesForStatus', () => {
  it('counts down as the delivery progresses', () => {
    const order = ['driver_assigned', 'arrived_at_restaurant', 'picked_up', 'on_the_way', 'arrived'];
    const etas = order.map((s) => etaMinutesForStatus(s) ?? -1);
    for (let i = 1; i < etas.length; i += 1) {
      const cur = etas[i]!;
      const prev = etas[i - 1]!;
      assert.ok(cur < prev, `${order[i]} ETA should be lower than ${order[i - 1]}`);
    }
    assert.equal(etaMinutesForStatus('delivered'), 0);
  });
});
