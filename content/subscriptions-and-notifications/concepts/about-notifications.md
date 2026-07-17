# About Notifications

This document explains the notifications system used by the site and provides implementation guidance, schemas, and operational best practices.

## Goals
- Deliver timely, relevant messages to users while respecting preferences and privacy.
- Ensure high reliability and observability of notification delivery.
- Minimize user churn from unwanted messages (opt-outs, unsubscribe flows).

## Overview
Notifications inform users about important events (orders, price changes, promotions, system alerts) and can be delivered via email, in-app UI, or SMS depending on user preferences and message priority.

## Notification Types
- Transactional: order confirmations, shipping updates, password resets. High priority; must be delivered reliably.
- Promotional: offers, discounts, product recommendations. Low priority; requires opt-in and unsubscribe links.
- System: maintenance alerts, policy updates, rate-limit/infrastructure warnings. Medium priority; may be account-wide.

## Delivery Channels
- Email: primary channel for receipts, confirmations, and account messages. Use verified sending domains and DKIM/SPF.
- In-app: badge counts, toast messages, and notification center for signed-in users.
- SMS: for urgent transactional alerts when explicitly enabled by the user.
- Push (future): mobile/web push notifications for opt-in devices.

## User Preferences & Compliance
- Users must be able to opt in/out of promotional channels and configure preferences per channel.
- All promotional outbound messages must include an unsubscribe mechanism complying with applicable laws (e.g., CAN-SPAM, GDPR guidance).
- Store consent timestamps and allow audit of consent changes.

## Event Schema (recommended)
Use a consistent event envelope for all notifications produced by backend services:

```json
{
	"event_id": "uuid",
	"event_type": "order.created",
	"occurred_at": "2026-07-01T12:34:56Z",
	"user_id": "12345",
	"priority": "high|medium|low",
	"payload": { /* event-specific data */ },
	"meta": { "source": "orders-service", "trace_id": "..." }
}
```

Guidelines:
- Keep event payloads small; reference richer objects via IDs.
- Include a `priority` and `trace_id` for observability.

## Templates & Localization
- Use a templating engine that supports safe variable substitution and HTML/text variants.
- Provide language fallbacks and store translations alongside templates.
- Include required links (unsubscribe, manage preferences) in every promotional template.

## Delivery Flow
1. Producer emits events to a message bus (e.g., Kafka, SNS).
2. Notification dispatcher consumes events, resolves user preferences, and selects channel(s).
3. Dispatcher renders template(s) and enqueues channel-specific delivery tasks.
4. Channel worker (email/sms/push) performs delivery and records status (sent/failed/bounced).
5. Retry/backoff logic handles transient failures; permanent failures mark as failed with reason.

## Rate Limiting, Batching & Deduplication
- Apply per-user rate limits for high-volume event streams (e.g., price updates).
- Batch similar events into summary digests where appropriate.
- Deduplicate by `event_id` before rendering to avoid double sends.

## Monitoring & Alerts
- Track delivery metrics: attempts, successes, failures, bounces, opens, clicks.
- Monitor queue depth, error rates, and worker lag.
- Alert on sustained delivery failures or spikes in bounces/unsubscribes.

## Security & Privacy
- Avoid embedding PII in message bodies unless necessary; prefer identifiers and links to secure pages.
- Encrypt sensitive data at rest and in transit.
- Rotate credentials used for third-party providers and restrict access via least privilege.

## Example API: send notification (pseudo)

```http
POST /api/notifications/send
Content-Type: application/json

{
	"event_type": "order.created",
	"user_id": "12345",
	"payload": { "order_id": "ABC-123", "total": 49.99 }
}
```

Response: 202 Accepted with `event_id` assigned.

## Operational Considerations
- Maintain a suppression list for bounced/blocked addresses.
- Provide an admin UI to replay events or view delivery logs.
- Document provider-specific limits (SMTP, SMS gateways) and implement graceful degradation.

## Next Steps
- Expand this doc with concrete service names, configuration values, and links to implementation code.
- Add example templates and localization keys.

---

If you want, I can (pick one):
- add example templates and translation keys,
- implement a sample event consumer skeleton, or
- create a checklist for onboarding a new notification provider.
