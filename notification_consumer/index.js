const fs = require('fs');
const path = require('path');
const { JobQueue } = require('./queue');
const { dispatchNotification } = require('./notification_dispatcher');
const { processEmailJob } = require('./email_worker');

const args = process.argv.slice(2);
const eventPath = args[0] || 'sample_event.json';
const sendMode = args.includes('--send');

function loadEvent(file) {
  const raw = fs.readFileSync(path.resolve(__dirname, file), 'utf8');
  return JSON.parse(raw);
}

async function main() {
  const event = loadEvent(eventPath);
  const jobs = dispatchNotification(event, { send: sendMode });
  const queue = new JobQueue();

  if (!jobs.length) {
    console.log('No notification jobs to process.');
    return;
  }

  queue.enqueueAll(jobs);

  await queue.processAll(async (job) => {
    const result = await processEmailJob(job);

    if (sendMode) {
      console.log(`Email sent to ${job.to}:`, result.messageId || result.status || result.response);
    } else {
      console.log('--- Notification job ---');
      console.log('Job:', {
        type: job.type,
        to: job.to,
        subject: job.subject,
        templateBase: job.templateBase
      });
      console.log('--- Rendered plaintext ---');
      console.log(result.text);
      console.log('--- Rendered HTML ---');
      console.log(result.html);
    }
  }, {
    maxRetries: 2,
    onError: (error, job) => {
      console.error(`Job failed for ${job.type} to ${job.to}:`, error.message);
    }
  });
}

main().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
