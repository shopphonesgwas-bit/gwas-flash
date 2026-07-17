PR: Add notifications concepts documentation

Summary
-------
This PR adds and expands documentation for the site's notifications system and includes example templates and translation keys.

What I changed
- Expanded `content/subscriptions-and-notifications/concepts/about-notifications.md` with:
  - goals, event schema, delivery flow, rate limiting, monitoring, security, and operational guidance
  - example API request and recommended event envelope
- Added example templates:
  - `content/subscriptions-and-notifications/templates/order_confirmation.html`
  - `content/subscriptions-and-notifications/templates/order_confirmation.txt`
  - `content/subscriptions-and-notifications/templates/promo_email.html`
  - `content/subscriptions-and-notifications/templates/promo_email.txt`
- Added English translation keys:
  - `content/subscriptions-and-notifications/translations/en/notifications.json`

Suggested reviewers
- Docs owner
- Backend notifications owner

Notes & next steps
- Add concrete service names and configuration values to the concept doc.
- Add template tests or snapshot checks as part of CI.
- Optionally scaffold a sample event consumer and channel workers.
- Added provider onboarding checklist documentation.

Testing
- Manual review of templates and doc content recommended. No code changes in runtime paths.
