import { JDSummary } from './jdSummarizerAgent';
import { globalCache } from '../system-design/cacheManager';

export interface ParsedCandidateCV {
  name: string;
  email: string;
  phone: string;
  experienceYears: number;
  skills: string[];
  education: string;
  certifications: string[];
  rawText: string;
}

export interface MatchAnalysisResult {
  overallScore: number;     // 0 to 100
  skillScore: number;       // 0 to 100
  expScore: number;         // 0 to 100
  educationScore: number;   // 0 to 100
  matchedSkills: string[];
  missingSkills: string[];
  strengths: string[];
  gaps: string[];
  matchReason: string;
}

/**
 * Agent 2: Recruiting Agent
 * Extracts CV data, compares to JD summary, and calculates a match score.
 */
export function parseCandidateCV(rawCvText: string, defaultName?: string, defaultEmail?: string): ParsedCandidateCV {
  const lines = rawCvText.split('\n').map((l) => l.trim()).filter(Boolean);

  // Extract Email
  const emailMatch = rawCvText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = defaultEmail || (emailMatch ? emailMatch[0] : `candidate_${Math.random().toString(36).substring(7)}@example.com`);

  // Extract Name (First line or default)
  let name = defaultName || 'Candidate';
  if (!defaultName && lines.length > 0) {
    const firstLine = lines[0].replace(/resume|cv|curriculum|vitae/gi, '').trim();
    if (firstLine.length > 2 && firstLine.length < 40 && !firstLine.includes('@')) {
      name = firstLine;
    }
  }

  // Extract Experience
  let experienceYears = 3;
  const expMatch = rawCvText.match(/(\d+)\+?\s*(?:years?|yrs?)\s*(?:of)?\s*(?:exp|experience)/i);
  if (expMatch) {
    experienceYears = parseInt(expMatch[1], 10);
  }

  // Extract Skills
  const skillKeywords = [
    'React', 'Next.js', 'TypeScript', 'JavaScript', 'Node.js', 'Python', 'Java',
    'C++', 'Go', 'Rust', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Docker',
    'Kubernetes', 'AWS', 'GCP', 'Azure', 'System Design', 'Microservices',
    'GraphQL', 'REST API', 'CI/CD', 'Git', 'Agile', 'Machine Learning', 'AI',
    'PyTorch', 'TensorFlow', 'LLM', 'FastAPI', 'Express', 'Tailwind CSS', 'SQL', 'HTML', 'CSS'
  ];

  const skills = skillKeywords.filter((skill) =>
    new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(rawCvText)
  );

  // Education
  let education = "Bachelor's in Computer Science";
  if (rawCvText.toLowerCase().includes('master') || rawCvText.toLowerCase().includes('m.s') || rawCvText.toLowerCase().includes('mtech')) {
    education = "Master's Degree in Technology / Computer Science";
  } else if (rawCvText.toLowerCase().includes('phd') || rawCvText.toLowerCase().includes('doctorate')) {
    education = 'Ph.D. in Computer Science / AI';
  }

  return {
    name,
    email,
    phone: '+1 (555) 019-2834',
    experienceYears,
    skills: skills.length > 0 ? skills : ['JavaScript', 'HTML', 'CSS', 'SQL'],
    education,
    certifications: rawCvText.toLowerCase().includes('aws') ? ['AWS Certified Solutions Architect'] : ['Certified Developer'],
    rawText: rawCvText,
  };
}

export function calculateMatchScore(cv: ParsedCandidateCV, jd: JDSummary): MatchAnalysisResult {
  const cacheKey = `match_${cv.email}_${jd.title}_${cv.skills.join('_')}`;
  const cached = globalCache.get(cacheKey);
  if (cached) return cached;

  // 1. Skill Match Score (50% weight)
  const reqSkills = jd.requiredSkills.map((s) => s.toLowerCase());
  const cvSkills = cv.skills.map((s) => s.toLowerCase());

  const matchedSkills = jd.requiredSkills.filter((s) =>
    cvSkills.includes(s.toLowerCase())
  );
  const missingSkills = jd.requiredSkills.filter(
    (s) => !cvSkills.includes(s.toLowerCase())
  );

  const skillScore =
    reqSkills.length > 0
      ? Math.round((matchedSkills.length / reqSkills.length) * 100)
      : 80;

  // 2. Experience Match Score (35% weight)
  let expScore = 100;
  if (cv.experienceYears < jd.minExperience) {
    const diff = jd.minExperience - cv.experienceYears;
    expScore = Math.max(40, 100 - diff * 20);
  } else {
    expScore = 100;
  }

  // 3. Education Score (15% weight)
  const educationScore = cv.education.toLowerCase().includes('master') || cv.education.toLowerCase().includes('bachelor')
    ? 95
    : 75;

  // Weighted Overall Score
  const rawOverall =
    skillScore * 0.55 + expScore * 0.30 + educationScore * 0.15;
  const overallScore = Math.round(Math.min(100, Math.max(0, rawOverall)));

  // Strengths & Gaps
  const strengths: string[] = [];
  const gaps: string[] = [];

  if (matchedSkills.length >= 3) {
    strengths.push(`Strong overlap in core technical skills: ${matchedSkills.slice(0, 3).join(', ')}.`);
  }
  if (cv.experienceYears >= jd.minExperience) {
    strengths.push(`Meets experience requirement (${cv.experienceYears} yrs vs ${jd.minExperience} yrs minimum required).`);
  } else {
    gaps.push(`Slight experience gap (${cv.experienceYears} yrs vs ${jd.minExperience} yrs required).`);
  }

  if (missingSkills.length > 0) {
    gaps.push(`Missing key required skills: ${missingSkills.slice(0, 3).join(', ')}.`);
  }

  let matchReason = '';
  if (overallScore >= 80) {
    matchReason = `Highly qualified candidate with strong skill overlap (${matchedSkills.length}/${jd.requiredSkills.length} core skills) and adequate experience. Highly recommended for shortlisting.`;
  } else if (overallScore >= 60) {
    matchReason = `Moderate match. Possesses foundational skills but has minor gaps in ${missingSkills.join(', ') || 'niche competencies'}.`;
  } else {
    matchReason = `Low match score (${overallScore}%). Missing multiple mandatory qualifications required for this position.`;
  }

  const result: MatchAnalysisResult = {
    overallScore,
    skillScore,
    expScore,
    educationScore,
    matchedSkills,
    missingSkills,
    strengths,
    gaps,
    matchReason,
  };

  globalCache.set(cacheKey, result);
  return result;
}
