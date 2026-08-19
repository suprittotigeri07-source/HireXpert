import { NextRequest, NextResponse } from 'next/server';
import { evaluateShortlist, CandidateMatchRecord } from '@/lib/agents/shortlistingAgent';
import { rateLimiter } from '@/lib/system-design/rateLimiter';

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    const rateCheck = rateLimiter.check(ip);

    if (!rateCheck.allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 });
    }

    const { candidates, threshold } = await req.json();

    if (!Array.isArray(candidates)) {
      return NextResponse.json({ error: 'Candidates array is required' }, { status: 400 });
    }

    const thresholdPercent = typeof threshold === 'number' ? threshold : 80;

    // Execute Agent 3 Shortlisting
    const shortlistSummary = evaluateShortlist(candidates as CandidateMatchRecord[], thresholdPercent);

    return NextResponse.json({
      success: true,
      shortlistSummary,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server Error' }, { status: 500 });
  }
}
