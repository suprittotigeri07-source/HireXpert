export interface CandidateMatchRecord {
  id: string;
  candidateName: string;
  candidateEmail: string;
  jobTitle: string;
  overallScore: number;
  skillScore: number;
  expScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  matchReason: string;
  status: 'PENDING' | 'SHORTLISTED' | 'REJECTED' | 'SCHEDULED';
  createdAt: string;
}

export interface ShortlistSummary {
  threshold: number;
  totalEvaluated: number;
  totalShortlisted: number;
  totalRejected: number;
  shortlistRatio: number;
  shortlistedCandidates: CandidateMatchRecord[];
}

/**
 * Agent 3: Shortlisting Agent
 * Evaluates candidate match scores based on threshold (e.g., 80% match) and shortlists eligible candidates.
 */
export function evaluateShortlist(
  candidates: CandidateMatchRecord[],
  thresholdPercent: number = 80
): ShortlistSummary {
  const sorted = [...candidates].sort((a, b) => b.overallScore - a.overallScore);

  const shortlistedCandidates: CandidateMatchRecord[] = [];
  let totalShortlisted = 0;
  let totalRejected = 0;

  sorted.forEach((c) => {
    const isShortlisted = c.overallScore >= thresholdPercent;
    if (isShortlisted) {
      totalShortlisted++;
      shortlistedCandidates.push({
        ...c,
        status: c.status === 'SCHEDULED' ? 'SCHEDULED' : 'SHORTLISTED',
      });
    } else {
      totalRejected++;
    }
  });

  const total = candidates.length;

  return {
    threshold: thresholdPercent,
    totalEvaluated: total,
    totalShortlisted,
    totalRejected,
    shortlistRatio: total === 0 ? 0 : Math.round((totalShortlisted / total) * 100),
    shortlistedCandidates,
  };
}
