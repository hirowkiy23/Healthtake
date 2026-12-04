import { describe, it, expect } from 'vitest';
import type { Order, OrderStatus } from '../types/domain';

/**
 * The legal restaurant-owner transitions are enforced server-side by the
 * `is_valid_order_status_transition` guard. These tests document the owner's
 * allowed workflow so the dashboard UI stays in sync with the DB guard.
 */
const OWNER_TRANSITIONS: Array<[OrderStatus, OrderStatus, boolean]> = [
  ['pending', 'accepted', true],
  ['pending', 'rejected', true],
  ['pending', 'preparing', false], // must accept first
  ['accepted', 'preparing', true],
  ['accepted', 'rejected', true],
  ['preparing', 'ready_for_pickup', true],
  ['preparing', 'delivered', false], // owner cannot deliver
  ['ready_for_pickup', 'picked_up', true], // driver action
  ['ready_for_pickup', 'delivered', false],
  ['accepted', 'ready_for_pickup', false], // skip preparing
];

// Mirror of the SQL guard (migration 00005) for documentation parity.
function isValidTransition(oldS: OrderStatus, newS: OrderStatus): boolean {
  if (oldS === newS) return true;
  const allowed: Array<[OrderStatus, OrderStatus]> = [
    ['pending', 'accepted'],
    ['pending', 'rejected'],
    ['pending', 'cancelled'],
    ['accepted', 'preparing'],
    ['accepted', 'rejected'],
    ['accepted', 'cancelled'],
    ['preparing', 'ready_for_pickup'],
    ['preparing', 'cancelled'],
    ['ready_for_pickup', 'picked_up'],
    ['ready_for_pickup', 'cancelled'],
    ['picked_up', 'delivered'],
    ['picked_up', 'cancelled'],
  ];
  return allowed.some(([a, b]) => a === oldS && b === newS);
}

describe('order status transition guard (owner workflow parity)', () => {
  for (const [from, to, expected] of OWNER_TRANSITIONS) {
    it(`${from} -> ${to} is ${expected ? 'allowed' : 'rejected'}`, () => {
      expect(isValidTransition(from, to)).toBe(expected);
    });
  }
});

describe('order grouping', () => {
  const order = (status: OrderStatus): Order =>
    ({
      id: status,
      status,
      order_items: [],
      subtotal: 0,
      delivery_fee: 0,
      total_amount: 0,
      delivery_address: '',
      created_at: '',
      updated_at: '',
      customer_id: '',
      restaurant_id: '',
    }) as Order;

  it('separates pending from active and history', () => {
    const orders = [
      order('pending'),
      order('accepted'),
      order('preparing'),
      order('ready_for_pickup'),
      order('delivered'),
      order('rejected'),
      order('cancelled'),
    ];
    const pending = orders.filter((o) => o.status === 'pending');
    const active = orders.filter((o) =>
      ['accepted', 'preparing', 'ready_for_pickup'].includes(o.status),
    );
    const history = orders.filter((o) =>
      ['delivered', 'rejected', 'cancelled'].includes(o.status),
    );
    expect(pending).toHaveLength(1);
    expect(active).toHaveLength(3);
    expect(history).toHaveLength(3);
  });
});
