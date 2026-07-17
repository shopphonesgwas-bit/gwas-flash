const { test } = require('node:test');
const assert = require('node:assert');
const { JobQueue } = require('./queue');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

test('enqueue and process jobs sequentially', async () => {
  const queue = new JobQueue();
  const processed = [];

  queue.enqueue({ type: 'email', id: '1' });
  queue.enqueue({ type: 'email', id: '2' });

  await queue.processAll(async (job) => {
    processed.push(job.id);
  });

  assert.deepStrictEqual(processed, ['1', '2']);
  assert.strictEqual(queue.size(), 0);
});

test('retries failed jobs up to maxRetries', async () => {
  const queue = new JobQueue();
  let attempts = 0;

  queue.enqueue({ type: 'email', id: 'retry' });

  await queue.processAll(async () => {
    attempts += 1;
    if (attempts < 3) {
      throw new Error('temporary failure');
    }
  }, {
    maxRetries: 2,
    onError: () => {}
  });

  assert.strictEqual(attempts, 3);
  assert.strictEqual(queue.size(), 0);
});

test('onError is called when job fails after retries', async () => {
  const queue = new JobQueue();
  let errorCalled = false;

  queue.enqueue({ type: 'email', id: 'fail' });

  await queue.processAll(async () => {
    throw new Error('permanent failure');
  }, {
    maxRetries: 0,
    onError: () => {
      errorCalled = true;
    }
  });

  assert.strictEqual(errorCalled, true);
  assert.strictEqual(queue.size(), 0);
});
