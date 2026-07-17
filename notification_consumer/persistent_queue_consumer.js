const fs = require('fs');
const path = require('path');
const { PersistentQueue } = require('./persistent_queue');
const { dispatchNotification } = require('./notification_dispatcher');
const { processEmailJob } = require('./email_worker');

const args = process.argv.slice(2);
const eventPath = args.find((arg) => !arg.startsWith('--')) || 'sample_event.json';
const consumeMode = args.includes('--consume');
const sendMode = args.includes('--send');
const persistMode = args.includes('--produce') || (!consumeMode && args.length === 0);

function loadEvent(file) {
  const fullPath = path.resolve(__dirname, file);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Event file not found: ${file}`);
  }
  return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
}

async function produce(eventFile) {
  const event = loadEvent(eventFile);
  const jobs = dispatchNotification(event, { send: false });
  const queue = new PersistentQueue();

  if (!jobs.length) {
    console.log('No notification jobs to enqueue.');
    return;
  }

  queue.enqueueAll(jobs);
  console.log(`Enqueued ${jobs.length} job(s) to ${queue.storageFile}.`);
}

async function consume() {
  const queue = new PersistentQueue();

  if (queue.size() === 0) {
    console.log('No queued jobs to consume.');
    return;
  }

  await queue.processAll(async (job) => {
    const result = await processEmailJob(Object.assign({}, job, { send: sendMode }));

    if (sendMode) {
      console.log(`Email sent to ${job.to}:`, result.messageId || result.status || result.response);
    } else {
      console.log('Processed queued job:', job.type, job.to, job.subject);
    }
  }, {
    maxRetries: 2,
    onError: (error, job) => {
      console.error(`Failed job for ${job.to}:`, error.message);
    }
  });
}

async function main() {
  if (consumeMode) {
    await consume();
  } else if (persistMode) {
    await produce(eventPath);
  } else {
    console.log('Usage: node persistent_queue_consumer.js [event.json] [--produce] [--consume] [--send]');
    console.log('  --produce  enqueue jobs to persistent queue');
    console.log('  --consume  process jobs from persistent queue');
    console.log('  --send     send email when consuming jobs');
  }
}

main().catch((err) => {
  console.error('Error:', err.message || err);
  process.exit(1);
});
