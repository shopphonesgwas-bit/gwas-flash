const { renderTemplate } = require('./template_renderer');
const { sendEmail } = require('./mailer');

async function processEmailJob(job) {
  if (!job || job.type !== 'email') {
    throw new Error('Invalid job type for email worker');
  }

  const text = renderTemplate(`${job.templateBase}.txt`, job.context);
  const html = renderTemplate(`${job.templateBase}.html`, job.context);

  if (job.send) {
    return sendEmail({
      to: job.to,
      subject: job.subject,
      text,
      html
    });
  }

  return { text, html, subject: job.subject, to: job.to };
}

module.exports = { processEmailJob };
