import { NextResponse } from 'next/server';
import { parseCandidateCV, calculateMatchScore } from '@/lib/agents/recruitingAgent';
import { summarizeJobDescription } from '@/lib/agents/jdSummarizerAgent';
import { rateLimiter } from '@/lib/system-design/rateLimiter';
import { taskQueue } from '@/lib/system-design/taskQueue';

export async function POST(req) {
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

    const jdSummary = summarizeJobDescription(jdRawText, jdTitle || 'Role');
    const cv = parseCandidateCV(rawCvText, candidateName, candidateEmail);
    const matchAnalysis = calculateMatchScore(cv, jdSummary);

    taskQueue.enqueue('CV_Ingest_MATCH', { candidate: cv.name, score: matchAnalysis.overallScore });

    return NextResponse.json({
      success: true,
      candidate: cv,
      matchAnalysis,
      jdSummary,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Server Error' }, { status: 500 });
  }
}
