import { NextRequest, NextResponse } from 'next/server';
import { parseCandidateCV, calculateMatchScore } from '@/lib/agents/recruitingAgent';
import { summarizeJobDescription } from '@/lib/agents/jdSummarizerAgent';
import { rateLimiter } from '@/lib/system-design/rateLimiter';
import { taskQueue } from '@/lib/system-design/taskQueue';

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    const rateCheck = rateLimiter.check(ip);

    if (!rateCheck.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. System protection enabled for 20k users load limit.' },
        { status: 429 }
      );
    }

    const { rawCvText, candidateName, candidateEmail, jdRawText, jdTitle } = await req.json();

    if (!rawCvText || !jdRawText) {
      return NextResponse.json({ error: 'Both raw CV text and Job Description are required' }, { status: 400 });
    }

    // 1. Summarize JD via Agent 1
    const jdSummary = summarizeJobDescription(jdRawText, jdTitle || 'Role');

    // 2. Parse CV via Agent 2
    const cv = parseCandidateCV(rawCvText, candidateName, candidateEmail);

    // 3. Compute Match Analysis via Agent 2
    const matchAnalysis = calculateMatchScore(cv, jdSummary);

    // Enqueue task for background system tracking
    taskQueue.enqueue('CV_Ingest_MATCH', { candidate: cv.name, score: matchAnalysis.overallScore });

    return NextResponse.json({
      success: true,
      candidate: cv,
      matchAnalysis,
      jdSummary,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server Error' }, { status: 500 });
  }
}
