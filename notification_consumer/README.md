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

What this does
- Loads `sample_event.json`, renders plaintext and HTML templates with Nunjucks, and prints both outputs.
- In send mode, it also sends the rendered email via SMTP.

Next steps
- Replace console output with enqueueing to an email worker or direct provider integration.
