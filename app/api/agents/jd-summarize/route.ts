import { NextRequest, NextResponse } from 'next/server';
import { summarizeJobDescription } from '@/lib/agents/jdSummarizerAgent';
import { rateLimiter } from '@/lib/system-design/rateLimiter';
import { taskQueue } from '@/lib/system-design/taskQueue';

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    const rateCheck = rateLimiter.check(ip);

    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. System design protection activated for 20k users load limit.' },
        { status: 429 }
      );
    }

    const { rawText, title } = await req.json();

    if (!rawText || rawText.trim().length === 0) {
      return NextResponse.json({ error: 'Raw Job Description text is required' }, { status: 400 });
    }

    // Execute Agent 1
    const summary = summarizeJobDescription(rawText, title);

    // Enqueue job metrics event
    taskQueue.enqueue('JD_SUMMARIZE', { title: summary.title });

    return NextResponse.json({
      success: true,
      summary,
      rateLimit: rateCheck,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}
