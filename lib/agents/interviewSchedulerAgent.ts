export interface InterviewInvitation {
  candidateName: string;
  candidateEmail: string;
  jobTitle: string;
  interviewDate: string;
  timeSlot: string;
  format: string;
  meetingLink: string;
  emailSubject: string;
  emailBody: string;
}

/**
 * Agent 4: Interview Scheduler Agent
 * Sends personalized interview requests to shortlisted candidates, including available dates, times, and interview format written in email.
 */
export function generateInterviewInvite(
  candidateName: string,
  candidateEmail: string,
  jobTitle: string,
  customDate?: string,
  customTime?: string,
  format: string = 'Remote Video Interview (Google Meet)'
): InterviewInvitation {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 2);
  
  const formattedDate = customDate || tomorrow.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const timeSlot = customTime || '10:00 AM - 11:00 AM EST';
  const meetingRoomId = `meet-${Math.random().toString(36).substring(2, 8)}`;
  const meetingLink = `https://meet.hirexpert.io/${meetingRoomId}`;

  const emailSubject = `Interview Invitation: ${jobTitle} Role at HireXpert`;
  
  const emailBody = `Dear ${candidateName},

Thank you for applying for the ${jobTitle} position at HireXpert. Based on our multi-agent AI resume screening process, your qualifications and background stood out as an outstanding match for our team.

We would love to invite you for a formal technical interview!

Interview Details:
------------------
Position: ${jobTitle}
Date: ${formattedDate}
Time Slot: ${timeSlot}
Format: ${format}
Video Link: ${meetingLink}

Agenda:
1. Technical background & past project discussions (25 mins)
2. Architecture & System Design walkthrough (20 mins)
3. Q&A and next steps (15 mins)

Please confirm if this date and time slot works for you by replying directly to this email or clicking the meeting link below to confirm.

Best regards,

Talent Acquisition Team
HireXpert AI Recruitment Platform`;

  return {
    candidateName,
    candidateEmail,
    jobTitle,
    interviewDate: formattedDate,
    timeSlot,
    format,
    meetingLink,
    emailSubject,
    emailBody,
  };
}
