const path = require('path');

function buildOrderContext(event) {
  const payload = event.payload || {};

  return {
    user_name: payload.user_name || 'Customer',
    order_id: payload.order_id,
    occurred_at: event.occurred_at,
    total: payload.total,
    items: payload.items || [],
    account_url: 'https://example.com/account',
    manage_preferences_url: 'https://example.com/account/notifications',
    unsubscribe_url: 'https://example.com/unsubscribe'
  };
}

function resolveRecipient(event) {
  return event.payload?.email || process.env.TEST_EMAIL_RECIPIENT || 'recipient@example.com';
}

function dispatchNotification(event, { send = false } = {}) {
  if (!event || !event.event_type) {
    throw new Error('Invalid event: missing event_type');
  }

  switch (event.event_type) {
    case 'order.created': {
      const context = buildOrderContext(event);
      return [
        {
          type: 'email',
          to: resolveRecipient(event),
          subject: `Your order ${context.order_id} is confirmed`,
          templateBase: 'order_confirmation',
          context,
          send
        }
      ];
    }
    default:
      console.warn(`No notification flow defined for event_type=${event.event_type}`);
      return [];
  }
}

module.exports = { dispatchNotification };
