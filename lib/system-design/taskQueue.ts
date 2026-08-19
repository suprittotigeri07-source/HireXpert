// Asynchronous Multi-Agent Worker Queue & Batch Processing Pipeline

export type JobStatus = 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface TaskJob<T = any> {
  id: string;
  type: 'JD_SUMMARIZE' | 'CV_Ingest_MATCH' | 'BATCH_MATCH' | 'SEND_INTERVIEW';
  data: T;
  status: JobStatus;
  progress: number;
  result?: any;
  error?: string;
  queuedAt: number;
  completedAt?: number;
}

export interface TaskQueueMetrics {
  totalJobs: number;
  queued: number;
  processing: number;
  completed: number;
  failed: number;
  concurrencyLimit: number;
}

class MultiAgentTaskQueue {
  private queue: TaskJob[] = [];
  private activeJobs: Map<string, TaskJob> = new Map();
  private completedJobs: Map<string, TaskJob> = new Map();
  private maxConcurrency: number;
  private isProcessing: boolean = false;

  constructor(maxConcurrency: number = 10) {
    this.maxConcurrency = maxConcurrency;
  }

  enqueue<T>(type: TaskJob['type'], data: T): TaskJob<T> {
    const job: TaskJob<T> = {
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

  private async processNext() {
    if (this.activeJobs.size >= this.maxConcurrency || this.queue.length === 0) {
      return;
    }

    const job = this.queue.shift();
    if (!job) return;

    job.status = 'PROCESSING';
    job.progress = 10;
    this.activeJobs.set(job.id, job);

    try {
      // Async worker processing tick
      setTimeout(async () => {
        job.progress = 50;
        // Simulating background multi-agent calculation step
        job.progress = 100;
        job.status = 'COMPLETED';
        job.completedAt = Date.now();

        this.activeJobs.delete(job.id);
        this.completedJobs.set(job.id, job);

        // Keep completed jobs size bounded
        if (this.completedJobs.size > 1000) {
          const firstKey = this.completedJobs.keys().next().value;
          if (firstKey) this.completedJobs.delete(firstKey);
        }

        this.processNext();
      }, 300);
    } catch (err: any) {
      job.status = 'FAILED';
      job.error = err.message || 'Unknown processing error';
      this.activeJobs.delete(job.id);
      this.completedJobs.set(job.id, job);
      this.processNext();
    }

    // Trigger next concurrent slot
    this.processNext();
  }

  getJob(id: string): TaskJob | undefined {
    return (
      this.activeJobs.get(id) ||
      this.completedJobs.get(id) ||
      this.queue.find((j) => j.id === id)
    );
  }

  getMetrics(): TaskQueueMetrics {
    return {
      totalJobs: this.queue.length + this.activeJobs.size + this.completedJobs.size,
      queued: this.queue.length,
      processing: this.activeJobs.size,
      completed: Array.from(this.completedJobs.values()).filter((j) => j.status === 'COMPLETED').length,
      failed: Array.from(this.completedJobs.values()).filter((j) => j.status === 'FAILED').length,
      concurrencyLimit: this.maxConcurrency,
    };
  }

  clear(): void {
    this.queue = [];
    this.activeJobs.clear();
    this.completedJobs.clear();
  }
}

export const taskQueue = new MultiAgentTaskQueue(15);
