const fs = require('fs');
const path = require('path');

const STORAGE_FILE = path.resolve(__dirname, 'queue_storage.json');

class PersistentQueue {
  constructor() {
    this.storageFile = STORAGE_FILE;
    this.jobs = this.loadJobs();
  }

  loadJobs() {
    try {
      if (!fs.existsSync(this.storageFile)) {
        return [];
      }
      const raw = fs.readFileSync(this.storageFile, 'utf8');
      return JSON.parse(raw || '[]');
    } catch (error) {
      return [];
    }
  }

  saveJobs() {
    fs.writeFileSync(this.storageFile, JSON.stringify(this.jobs, null, 2), 'utf8');
  }

  enqueue(job) {
    this.jobs.push(Object.assign({ retryCount: 0 }, job));
    this.saveJobs();
  }

  dequeue() {
    const job = this.jobs.shift();
    this.saveJobs();
    return job;
  }

  size() {
    return this.jobs.length;
  }

  async processAll(handler, options = {}) {
    const { maxRetries = 1, onError } = options;

    while (this.size() > 0) {
      const job = this.dequeue();
      try {
        await handler(job);
      } catch (error) {
        job.retryCount += 1;
        if (job.retryCount <= maxRetries) {
          this.enqueue(job);
        }
        if (typeof onError === 'function') {
          onError(error, job);
        }
      }
    }
  }
}

module.exports = { PersistentQueue };
