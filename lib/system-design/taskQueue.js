// Asynchronous Multi-Agent Worker Queue & Batch Processing Pipeline

class MultiAgentTaskQueue {
  constructor(maxConcurrency = 15) {
    this.queue = [];
    this.activeJobs = new Map();
    this.completedJobs = new Map();
    this.maxConcurrency = maxConcurrency;
  }

  enqueue(type, data) {
    const job = {
      id: `job_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      type,
      data,
      status: 'QUEUED',
      progress: 0,
      queuedAt: Date.now(),
    };

    this.queue.push(job);
    this.processNext();
    return job;
  }

  async processNext() {
    if (this.activeJobs.size >= this.maxConcurrency || this.queue.length === 0) {
      return;
    }

    const job = this.queue.shift();
    if (!job) return;

    job.status = 'PROCESSING';
    job.progress = 10;
    this.activeJobs.set(job.id, job);

    try {
      setTimeout(() => {
        job.progress = 100;
        job.status = 'COMPLETED';
        job.completedAt = Date.now();

        this.activeJobs.delete(job.id);
        this.completedJobs.set(job.id, job);

        if (this.completedJobs.size > 1000) {
          const firstKey = this.completedJobs.keys().next().value;
          if (firstKey) this.completedJobs.delete(firstKey);
        }

        this.processNext();
      }, 300);
    } catch (err) {
      job.status = 'FAILED';
      job.error = err.message || 'Unknown processing error';
      this.activeJobs.delete(job.id);
      this.completedJobs.set(job.id, job);
      this.processNext();
    }

    this.processNext();
  }

  getJob(id) {
    return (
      this.activeJobs.get(id) ||
      this.completedJobs.get(id) ||
      this.queue.find((j) => j.id === id)
    );
  }

  getMetrics() {
    const completedArr = Array.from(this.completedJobs.values());
    return {
      totalJobs: this.queue.length + this.activeJobs.size + this.completedJobs.size,
      queued: this.queue.length,
      processing: this.activeJobs.size,
      completed: completedArr.filter((j) => j.status === 'COMPLETED').length,
      failed: completedArr.filter((j) => j.status === 'FAILED').length,
      concurrencyLimit: this.maxConcurrency,
    };
  }

  clear() {
    this.queue = [];
    this.activeJobs.clear();
    this.completedJobs.clear();
  }
}

export const taskQueue = new MultiAgentTaskQueue(15);
