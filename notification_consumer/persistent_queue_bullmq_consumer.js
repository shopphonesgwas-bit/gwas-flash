const fs = require('fs');
const path = require('path');
const { enqueueAll, startWorker } = require('./persistent_queue_bullmq');
const { dispatchNotification } = require('./notification_dispatcher');
const { processEmailJob } = require('./email_worker');

const args = process.argv.slice(2);
const eventPath = args.find((arg) => !arg.startsWith('--')) || 'sample_event.json';
const consumeMode = args.includes('--consume');
const sendMode = args.includes('--send');
const produceMode = args.includes('--produce') || (!consumeMode && args.length === 0);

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

  if (!jobs.length) {
    console.log('No notification jobs to enqueue.');
    return;
  }

  await enqueueAll(jobs);
  console.log(`Enqueued ${jobs.length} job(s) to BullMQ queue.`);
}

async function consume() {
  console.log('Starting BullMQ worker, connecting to Redis...');

  const worker = startWorker(async (job) => {
    return processEmailJob(Object.assign({}, job, { send: sendMode }));
  }, {
    onError: (err, job) => console.error('Job failed:', job, err?.message || err)
  });

  console.log('Worker started. Waiting for jobs...');

  // Keep the process alive while the worker runs
  worker.on('completed', (job) => {
    console.log('Job completed:', job.id);
  });
}

async function main() {
  if (consumeMode) {
    await consume();
  } else if (produceMode) {
    await produce(eventPath);
  } else {
    console.log('Usage: node persistent_queue_bullmq_consumer.js [event.json] [--produce] [--consume] [--send]');
  }
}

main().catch((err) => {
  console.error('Error:', err.message || err);
  process.exit(1);
});
