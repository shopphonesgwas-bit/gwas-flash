const fs = require('fs');
const path = require('path');
const nunjucks = require('nunjucks');
const nodemailer = require('nodemailer');
const sendgrid = require('@sendgrid/mail');

const args = process.argv.slice(2);
const eventPath = args[0] || 'sample_event.json';
const sendMode = args.includes('--send');
const provider = process.env.EMAIL_PROVIDER || 'smtp';

function loadEvent(file) {
  const raw = fs.readFileSync(path.resolve(__dirname, file), 'utf8');
  return JSON.parse(raw);
}

function renderTemplate(templatePath, context) {
  const full = path.resolve(__dirname, '..', 'content', 'subscriptions-and-notifications', 'templates', templatePath);
  const tpl = fs.readFileSync(full, 'utf8');
  return nunjucks.renderString(tpl, context);
}

async function sendEmail({ to, subject, text, html }) {
  if (provider === 'sendgrid') {
    const apiKey = process.env.SENDGRID_API_KEY;
    if (!apiKey) {
      throw new Error('SENDGRID_API_KEY is required for SendGrid provider');
    }
    sendgrid.setApiKey(apiKey);
    const msg = {
      to,
      from: process.env.EMAIL_FROM || 'no-reply@example.com',
      subject,
      text,
      html
    };
    const response = await sendgrid.send(msg);
    return { messageId: response[0]?.headers?.['x-message-id'] || 'sendgrid', response: response[0]?.statusCode };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.example.com',
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: {
      user: process.env.SMTP_USER || 'user@example.com',
      pass: process.env.SMTP_PASS || 'secret'
    }
  });

  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'no-reply@example.com',
    to,
    subject,
    text,
    html
  });

  return info;
}

async function main() {
  const event = loadEvent(eventPath);
  if (event.event_type === 'order.created') {
    const context = Object.assign({}, event.payload, {
      user_name: event.payload.user_name || 'Customer',
      occurred_at: event.occurred_at,
      manage_preferences_url: 'https://example.com/account/notifications',
      unsubscribe_url: 'https://example.com/unsubscribe'
    });

    const textOutput = renderTemplate('order_confirmation.txt', context);
    const htmlOutput = renderTemplate('order_confirmation.html', context);

    console.log('--- Rendered notification (plaintext) ---');
    console.log(textOutput);
    console.log('--- Rendered notification (HTML) ---');
    console.log(htmlOutput);

    if (sendMode) {
      const subject = `Your order ${event.payload.order_id} is confirmed`;
      const to = process.env.TEST_EMAIL_RECIPIENT || 'recipient@example.com';
      console.log(`Sending email to ${to}...`);
      const info = await sendEmail({ to, subject, text: textOutput, html: htmlOutput });
      console.log('Email sent:', info.messageId || info.response);
    }
  } else {
    console.log('No handler for event_type:', event.event_type);
  }
}

main().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
