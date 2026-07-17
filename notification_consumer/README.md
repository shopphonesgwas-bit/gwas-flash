Notification consumer sample

Run this small demo to render the plaintext `order_confirmation.txt` and HTML `order_confirmation.html` templates using a sample event.

Prerequisites
- Node 16+ installed

Install and run

```bash
cd notification_consumer
npm install
npm start
```

Send test email

Using SMTP:

```powershell
$env:EMAIL_PROVIDER="smtp"
$env:SMTP_HOST="smtp.example.com"
$env:SMTP_PORT="587"
$env:SMTP_USER="user@example.com"
$env:SMTP_PASS="secret"
$env:EMAIL_FROM="no-reply@example.com"
$env:TEST_EMAIL_RECIPIENT="you@example.com"
npm run send
```

Using SendGrid:

```powershell
$env:EMAIL_PROVIDER="sendgrid"
$env:SENDGRID_API_KEY="YOUR_API_KEY"
$env:EMAIL_FROM="no-reply@example.com"
$env:TEST_EMAIL_RECIPIENT="you@example.com"
npm run send
```

Persistent queue consumer

```bash
# enqueue notification jobs to disk
node persistent_queue_consumer.js sample_event.json --produce

# process queued jobs from disk
node persistent_queue_consumer.js --consume

# process queued jobs and actually send email
$env:EMAIL_PROVIDER="smtp"
$env:SMTP_HOST="smtp.example.com"
$env:SMTP_PORT="587"
$env:SMTP_USER="user@example.com"
$env:SMTP_PASS="secret"
$env:EMAIL_FROM="no-reply@example.com"
node persistent_queue_consumer.js --consume --send
```

What this does
- Loads `sample_event.json`, dispatches the event to a notification flow, and renders templates using the email worker.
- In send mode, it sends the rendered email through the configured provider.

BullMQ / Redis usage

This repo includes a BullMQ-backed example that uses Redis for persistent queues.

Prerequisites
- Redis reachable at `REDIS_HOST`/`REDIS_PORT` (defaults to localhost:6379)

Produce jobs to BullMQ:

```bash
# enqueue jobs to Redis/BullMQ
node persistent_queue_bullmq_consumer.js sample_event.json --produce
```

Start a BullMQ worker:

```bash
# start worker (use --send to actually send emails)
node persistent_queue_bullmq_consumer.js --consume --send
```

Environment variables supported:
- `REDIS_HOST`, `REDIS_PORT`, `REDIS_PASSWORD`
- `BULLMQ_QUEUE` (defaults to `notifications`)


Worker scaffolding
- `notification_dispatcher.js` converts events into notification jobs.
- `queue.js` provides a simple in-memory job queue.
- `persistent_queue.js` provides a minimal file-backed persistent queue.
- `email_worker.js` renders templates and optionally sends the email.
- `mailer.js` abstracts SMTP vs SendGrid provider delivery.

Next steps
- Replace the in-memory queue with a broker-backed queue for production (Redis, RabbitMQ, SQS).
- Add more event types and channel-specific workers (SMS, push, in-app).
- Add end-to-end tests for event dispatching, queue behavior, and worker processing.
