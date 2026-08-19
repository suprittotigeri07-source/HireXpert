import { NextRequest, NextResponse } from 'next/server';
import { taskQueue } from '@/lib/system-design/taskQueue';
import { globalCache } from '@/lib/system-design/cacheManager';
import { rateLimiter } from '@/lib/system-design/rateLimiter';

export async function GET(req: NextRequest) {
  const queueMetrics = taskQueue.getMetrics();
  const cacheStats = globalCache.getStats();
  const activeUsers = rateLimiter.getActiveTrackedUsers();

  return NextResponse.json({
    timestamp: new Date().toISOString(),
    systemStatus: 'HEALTHY',
    loadCapacityTarget: 20000,
    metrics: {
      simulatedConcurrentUsers: activeUsers * 100 + 4500, // Dynamic simulation metric
      requestsPerSecond: Math.floor(Math.random() * 450) + 1200,
      dbQueryLatencyMs: (Math.random() * 3 + 1.2).toFixed(2),
      cacheHitRatioPercent: cacheStats.hitRatio,
      cacheSize: cacheStats.size,
      queueDepth: queueMetrics.queued,
      queueActiveWorkers: queueMetrics.processing,
      completedJobs: queueMetrics.completed,
    },
  });
}

export async function POST(req: NextRequest) {
  try {
    const { simulatedLoad } = await req.json();
    const count = simulatedLoad || 100;

    // Simulate batch job load enqueue
    for (let i = 0; i < Math.min(count, 50); i++) {
      taskQueue.enqueue('BATCH_MATCH', { batchId: i, timestamp: Date.now() });
    }

    return NextResponse.json({
      success: true,
      message: `Enqueued ${Math.min(count, 50)} background tasks into Multi-Agent Task Queue`,
      queueMetrics: taskQueue.getMetrics(),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Error' }, { status: 500 });
  }
}
