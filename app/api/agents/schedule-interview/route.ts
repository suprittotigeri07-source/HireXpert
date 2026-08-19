import { NextRequest, NextResponse } from 'next/server';
import { generateInterviewInvite } from '@/lib/agents/interviewSchedulerAgent';
import { taskQueue } from '@/lib/system-design/taskQueue';

export async function POST(req: NextRequest) {
  try {
    const { candidateName, candidateEmail, jobTitle, date, timeSlot, format } = await req.json();

    if (!candidateName || !candidateEmail || !jobTitle) {
      return NextResponse.json({ error: 'Candidate Name, Email, and Job Title are required' }, { status: 400 });
    }

    // Execute Agent 4 Interview Scheduler
    const invite = generateInterviewInvite(candidateName, candidateEmail, jobTitle, date, timeSlot, format);

    // Queue email dispatch task
    taskQueue.enqueue('SEND_INTERVIEW', { email: candidateEmail, title: jobTitle });

    return NextResponse.json({
      success: true,
      invite,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Server Error' }, { status: 500 });
  }
}
