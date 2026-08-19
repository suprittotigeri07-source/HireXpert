import { globalCache } from '../system-design/cacheManager';

export interface JDSummary {
  title: string;
  department: string;
  minExperience: number;
  requiredSkills: string[];
  niceToHaveSkills: string[];
  qualifications: string[];
  responsibilities: string[];
  summaryText: string;
}

/**
 * Agent 1: Job Description Summarizer Agent
 * Reads and summarizes key elements from JDs: required skills, experience, qualifications, and responsibilities.
 */
export function summarizeJobDescription(rawText: string, suggestedTitle: string = 'Software Engineer'): JDSummary {
  const cacheKey = `jd_sum_${Buffer.from(rawText.substring(0, 100)).toString('base64')}`;
  const cached = globalCache.get(cacheKey);
  if (cached) return cached;

  const lowerText = rawText.toLowerCase();

  // Skill Extraction dictionary
  const skillKeywords = [
    'React', 'Next.js', 'TypeScript', 'JavaScript', 'Node.js', 'Python', 'Java',
    'C++', 'Go', 'Rust', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Docker',
    'Kubernetes', 'AWS', 'GCP', 'Azure', 'System Design', 'Microservices',
    'GraphQL', 'REST API', 'CI/CD', 'Git', 'Agile', 'Machine Learning', 'AI',
    'PyTorch', 'TensorFlow', 'LLM', 'FastAPI', 'Express', 'Tailwind CSS', 'SQL'
  ];

  const foundSkills = skillKeywords.filter(skill => 
    new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(rawText)
  );

  // Extract Experience
  let minExperience = 2;
  const expMatch = rawText.match(/(\d+)\+?\s*(?:years?|yrs?)/i);
  if (expMatch) {
    minExperience = parseInt(expMatch[1], 10);
  }

  // Extract Responsibilities
  const responsibilities: string[] = [];
  const lines = rawText.split('\n').map(l => l.trim()).filter(Boolean);
  
  for (const line of lines) {
    if (line.startsWith('-') || line.startsWith('•') || line.startsWith('*') || /^\d+\./.test(line)) {
      const clean = line.replace(/^[-•*\d.]+\s*/, '').trim();
      if (clean.length > 10 && responsibilities.length < 5) {
        responsibilities.push(clean);
      }
    }
  }

  if (responsibilities.length === 0) {
    responsibilities.push(
      'Design, develop, and maintain high-scale robust backend and frontend software services.',
      'Collaborate with cross-functional product teams to deliver features on schedule.',
      'Optimize application performance, system scalability, and code quality.'
    );
  }

  // Qualifications
  const qualifications: string[] = [];
  if (lowerText.includes('bachelor') || lowerText.includes('bs') || lowerText.includes('computer science')) {
    qualifications.push("Bachelor's Degree in Computer Science, Software Engineering, or related field.");
  }
  if (lowerText.includes('master') || lowerText.includes('ms')) {
    qualifications.push("Master's Degree in Computer Science or technical discipline preferred.");
  }
  if (qualifications.length === 0) {
    qualifications.push("Bachelor's degree or equivalent practical engineering experience.");
  }

  const result: JDSummary = {
    title: suggestedTitle,
    department: lowerText.includes('data') ? 'Data Science & AI' : lowerText.includes('product') ? 'Product' : 'Engineering',
    minExperience,
    requiredSkills: foundSkills.length > 0 ? foundSkills : ['JavaScript', 'Node.js', 'SQL', 'System Design'],
    niceToHaveSkills: ['Docker', 'AWS', 'Redis', 'CI/CD'],
    qualifications,
    responsibilities,
    summaryText: `Looking for a ${suggestedTitle} with ${minExperience}+ years of experience proficient in ${foundSkills.slice(0, 4).join(', ')}. Key duties include driving system architecture, code execution, and scalable service delivery.`
  };

  globalCache.set(cacheKey, result);
  return result;
}
