const { test } = require('node:test');
const assert = require('node:assert');
const { renderTemplate } = require('./template_renderer');

const sharedContext = {
  user_name: 'Alex',
  order_id: 'ABC-123',
  occurred_at: '2026-07-17T12:00:00Z',
  total: '$49.99',
  items: [
    { name: 'Phone Case', quantity: 1, price: '$9.99' },
    { name: 'Charger', quantity: 1, price: '$39.99' }
  ],
  account_url: 'https://example.com/account',
  manage_preferences_url: 'https://example.com/account/notifications',
  unsubscribe_url: 'https://example.com/unsubscribe',
  promo_title: 'Flash sale!',
  promo_body: 'Save 20% on accessories.',
  promo_url: 'https://example.com/promo'
};

test('renders order confirmation plaintext template', () => {
  const output = renderTemplate('order_confirmation.txt', sharedContext);

  assert.ok(output.includes('Hi Alex,'));
  assert.ok(output.includes('Thanks for your order ABC-123 placed on 2026-07-17T12:00:00Z.'));
  assert.ok(output.includes('Order total: $49.99'));
  assert.ok(output.includes('- 1 x Phone Case — $9.99'));
  assert.ok(output.includes('Manage preferences: https://example.com/account/notifications'));
  assert.ok(output.includes('Unsubscribe: https://example.com/unsubscribe'));
});

test('renders order confirmation HTML template', () => {
  const output = renderTemplate('order_confirmation.html', sharedContext);

  assert.ok(output.includes('<p>Hi Alex,</p>'));
  assert.ok(output.includes('<strong>ABC-123</strong>'));
  assert.ok(output.includes('Order total: $49.99'));
  assert.ok(output.includes('<li>1 × Phone Case — $9.99</li>'));
  assert.ok(output.includes('<a href="https://example.com/account">account</a>'));
});

test('renders promo email plaintext template', () => {
  const output = renderTemplate('promo_email.txt', sharedContext);

  assert.ok(output.includes('Hi Alex,'));
  assert.ok(output.includes("We thought you'd like this: Flash sale!"));
  assert.ok(output.includes('View offer: https://example.com/promo'));
  assert.ok(output.includes('Unsubscribe: https://example.com/unsubscribe'));
});

test('renders promo email HTML template', () => {
  const output = renderTemplate('promo_email.html', sharedContext);

  assert.ok(output.includes('<strong>Flash sale!</strong>'));
  assert.ok(output.includes('<a href="https://example.com/promo">View offer</a>'));
});
