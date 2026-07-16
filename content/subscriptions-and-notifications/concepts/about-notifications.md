# About Notifications

This document explains the notifications system used by the site.

## Overview
Notifications inform users about important events (orders, price changes, promotions, system alerts) and can be delivered via email, in-app UI, or SMS depending on user preferences.

## Types
- Transactional: order confirmations, shipping updates.
- Promotional: offers, discounts, product recommendations.
- System: maintenance alerts, policy updates.

## Delivery Channels
- Email: primary channel for receipts and account messages.
- In-app: badge counts and toast messages while signed in.
- SMS: for urgent transactional alerts when enabled.

## User Preferences
Users can opt in/out of promotional notifications and configure delivery channels in account settings.

## Implementation Notes
- Events are produced by backend services and consumed by a notification dispatcher.
- Templates should be localized and include unsubscribe links where required.
- Rate limiting and batching should be used for high-volume events.

## Security & Privacy
- Personal data must be handled according to privacy policy.
- Sensitive notifications should avoid exposing full personal data in the message body.

(Stub — expand with product-specific details and links to APIs.)
