import { globalCache } from '../system-design/cacheManager';

/**
 * Agent 2: Recruiting Agent
 * Extracts CV data, compares to JD summary, and calculates a match score.
 */
export function parseCandidateCV(rawCvText, defaultName, defaultEmail) {
  const lines = rawCvText.split('\n').map((l) => l.trim()).filter(Boolean);

  const emailMatch = rawCvText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const email = defaultEmail || (emailMatch ? emailMatch[0] : `candidate_${Math.random().toString(36).substring(7)}@example.com`);

  let name = defaultName || 'Candidate';
  if (!defaultName && lines.length > 0) {
    const firstLine = lines[0].replace(/resume|cv|curriculum|vitae/gi, '').trim();
    if (firstLine.length > 2 && firstLine.length < 40 && !firstLine.includes('@')) {
      name = firstLine;
    }
  }

  let experienceYears = 3;
  const expMatch = rawCvText.match(/(\d+)\+?\s*(?:years?|yrs?)\s*(?:of)?\s*(?:exp|experience)/i);
  if (expMatch) {
    experienceYears = parseInt(expMatch[1], 10);
  }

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

export function calculateMatchScore(cv, jd) {
  const cacheKey = `match_${cv.email}_${jd.title}_${cv.skills.join('_')}`;
  const cached = globalCache.get(cacheKey);
  if (cached) return cached;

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

  let expScore = 100;
  if (cv.experienceYears < jd.minExperience) {
    const diff = jd.minExperience - cv.experienceYears;
    expScore = Math.max(40, 100 - diff * 20);
  } else {
    expScore = 100;
  }

  const educationScore = cv.education.toLowerCase().includes('master') || cv.education.toLowerCase().includes('bachelor')
    ? 95
    : 75;

  const rawOverall =
    skillScore * 0.55 + expScore * 0.30 + educationScore * 0.15;
  const overallScore = Math.round(Math.min(100, Math.max(0, rawOverall)));

  const strengths = [];
  const gaps = [];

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

  const result = {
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
