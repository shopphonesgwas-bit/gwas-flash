# Provider Onboarding Checklist

This checklist helps bring a new notification provider into the system safely and consistently.

## Provider selection
- [ ] Confirm provider supports required channels (email, SMS, push).
- [ ] Verify provider pricing model and rate limits.
- [ ] Check compliance requirements for the target regions.

## Integration requirements
- [ ] Obtain API keys, secrets, and account credentials.
- [ ] Add provider keys to secure configuration storage.
- [ ] Confirm TLS/SSL support and required cipher policies.
- [ ] Validate sender/domain verification process.

## Template & rendering support
- [ ] Confirm provider supports HTML and plaintext bodies.
- [ ] Confirm support for dynamic templates or template IDs.
- [ ] Verify required substitution syntax for variables.

## Delivery and retry logic
- [ ] Implement retry/backoff for transient failures.
- [ ] Map provider-specific error codes to internal failure categories.
- [ ] Add bounce/suppression handling where applicable.

## Monitoring and observability
- [ ] Capture provider response IDs in delivery logs.
- [ ] Expose delivery metrics: success, failure, bounce, throttling.
- [ ] Alert on high failure rates or provider quota exhaustion.

## Compliance and privacy
- [ ] Ensure unsubscribe and preference links are included in promotional emails.
- [ ] Verify PII is not exposed in message bodies unless required.
- [ ] Confirm data residency requirements with the provider.

## Launch checklist
- [ ] Run end-to-end test sends in staging.
- [ ] Validate message rendering for all supported languages.
- [ ] Verify opt-in/opt-out behavior in account settings.
- [ ] Document provider-specific configuration and maintenance notes.
