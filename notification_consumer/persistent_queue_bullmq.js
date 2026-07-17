const { Queue, Worker, QueueScheduler } = require('bullmq');

const connection = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: Number(process.env.REDIS_PORT || 6379),
  password: process.env.REDIS_PASSWORD || undefined
};

const queueName = process.env.BULLMQ_QUEUE || 'notifications';

function getQueue() {
  return new Queue(queueName, { connection });
}

async function enqueue(job) {
  const queue = getQueue();
  return queue.add(job.type || 'notification', job);
}

async function enqueueAll(jobs) {
  const queue = getQueue();
  return Promise.all(jobs.map((job) => queue.add(job.type || 'notification', job)));
}

function startWorker(processor, options = {}) {
  // ensure scheduler exists for delayed/retries
  new QueueScheduler(queueName, { connection });

  const worker = new Worker(
    queueName,
    async (job) => {
      return processor(job.data);
    },
    { connection }
  );

  worker.on('failed', (job, err) => {
    if (options.onError) options.onError(err, job.data);
  });

  return worker;
}

module.exports = { enqueue, enqueueAll, startWorker };
