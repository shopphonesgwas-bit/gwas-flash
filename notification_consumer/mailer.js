const nodemailer = require('nodemailer');
const sendgrid = require('@sendgrid/mail');

const provider = process.env.EMAIL_PROVIDER || 'smtp';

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
    return { messageId: response[0]?.headers?.['x-message-id'] || 'sendgrid', status: response[0]?.statusCode };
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

module.exports = { sendEmail };
