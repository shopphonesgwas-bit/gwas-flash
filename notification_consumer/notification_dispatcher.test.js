const { test } = require('node:test');
const assert = require('node:assert');
const { dispatchNotification } = require('./notification_dispatcher');

const sampleEvent = {
  event_type: 'order.created',
  occurred_at: '2026-07-18T12:00:00Z',
  payload: {
    order_id: 'ABC-123',
    user_name: 'Alex',
    email: 'alex@example.com',
    total: '$49.99',
    items: [{ name: 'Phone Case', quantity: 1, price: '$9.99' }]
  }
};

test('dispatchNotification emits an email job for order.created', () => {
  const jobs = dispatchNotification(sampleEvent, { send: false });

  assert.strictEqual(jobs.length, 1);
  assert.strictEqual(jobs[0].type, 'email');
  assert.strictEqual(jobs[0].to, 'alex@example.com');
  assert.strictEqual(jobs[0].templateBase, 'order_confirmation');
  assert.strictEqual(jobs[0].send, false);
});

test('dispatchNotification returns empty array for unknown event', () => {
  const jobs = dispatchNotification({ event_type: 'unknown.event' }, { send: false });
  assert.deepStrictEqual(jobs, []);
});
