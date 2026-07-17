class JobQueue {
  constructor() {
    this.jobs = [];
    this.processing = false;
  }

  enqueue(job) {
    if (!job || typeof job !== 'object') {
      throw new Error('Cannot enqueue invalid job');
    }
    this.jobs.push(Object.assign({ retryCount: 0 }, job));
  }

  enqueueAll(jobs) {
    if (!Array.isArray(jobs)) {
      throw new Error('enqueueAll requires an array of jobs');
    }
    jobs.forEach((job) => this.enqueue(job));
  }

  size() {
    return this.jobs.length;
  }

  async processAll(handler, options = {}) {
    if (this.processing) {
      throw new Error('Queue is already processing');
    }

    const { maxRetries = 1, onError } = options;
    this.processing = true;

    while (this.jobs.length > 0) {
      const job = this.jobs.shift();

      try {
        await handler(job);
      } catch (error) {
        job.retryCount += 1;
        if (job.retryCount <= maxRetries) {
          this.jobs.push(job);
        }

        if (typeof onError === 'function') {
          onError(error, job);
        }
      }
    }

    this.processing = false;
  }
}

module.exports = { JobQueue };
