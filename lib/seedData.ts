import { JDSummary } from './agents/jdSummarizerAgent';
import { ParsedCandidateCV } from './agents/recruitingAgent';

export const sampleJDs = [
  {
    id: 'jd_1',
    title: 'Senior Full Stack Engineer',
    company: 'HireXpert Core Tech',
    department: 'Engineering',
    rawText: `Job Title: Senior Full Stack Engineer
Location: Remote / Hybrid
Experience: 4+ years

We are looking for a Senior Full Stack Engineer to join our high-growth platform team.
Key Responsibilities:
- Build and scale responsive web applications using React, Next.js, and TypeScript.
- Design resilient REST APIs and microservices using Node.js, Express, and PostgreSQL.
- Implement system design best practices including caching (Redis), task queues, and rate limiting to support 20,000+ active users.
- Write automated unit tests and participate in CI/CD deployments.

Required Skills:
React, Next.js, TypeScript, Node.js, PostgreSQL, Redis, System Design, Docker, REST API

Qualifications:
Bachelor's degree in Computer Science or equivalent practical experience.`
  },
  {
    id: 'jd_2',
    title: 'Lead AI System Architect',
    company: 'HireXpert AI Labs',
    department: 'AI & Data Science',
    rawText: `Job Title: Lead AI System Architect
Location: Remote
Experience: 5+ years

We are seeking a Lead AI Architect to build multi-agent AI workflows and enterprise backend architectures.
Key Responsibilities:
- Architect multi-agent frameworks for document analysis and automated decision workflows.
- Deploy scalable LLM pipelines using Python, FastAPI, PyTorch, and Vector Databases.
- Optimize system throughput, database query latency, and memory caching.

Required Skills:
Python, FastAPI, Machine Learning, PyTorch, LLM, System Design, PostgreSQL, Docker, AWS

Qualifications:
Master's or Ph.D. in Computer Science, Artificial Intelligence, or technical field.`
  }
];

export const sampleCVs: ParsedCandidateCV[] = [
  {
    name: 'Sarah Chen',
    email: 'sarah.chen@techcorp.io',
    phone: '+1 (555) 234-5678',
    experienceYears: 5,
    skills: ['React', 'Next.js', 'TypeScript', 'Node.js', 'PostgreSQL', 'Redis', 'System Design', 'Docker', 'REST API', 'GraphQL'],
    education: "Master's Degree in Computer Science (Stanford)",
    certifications: ['AWS Certified Solutions Architect'],
    rawText: `Sarah Chen
Email: sarah.chen@techcorp.io
Phone: +1 (555) 234-5678
Experience: 5 years of full stack software engineering experience.
Built enterprise applications using React, Next.js, TypeScript, Node.js, and PostgreSQL.
Designed distributed system architectures handling high traffic loads with Redis caching and Docker containerization.`
  },
  {
    name: 'Alex Rivera',
    email: 'alex.rivera@devstudio.com',
    phone: '+1 (555) 876-5432',
    experienceYears: 4,
    skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'REST API', 'Git', 'Agile'],
    education: "Bachelor's in Software Engineering (UC Berkeley)",
    certifications: ['Certified Kubernetes Developer'],
    rawText: `Alex Rivera
Email: alex.rivera@devstudio.com
Experience: 4 years as a Full Stack Developer.
Proficient in React, TypeScript, Node.js, and SQL databases. Experienced with RESTful APIs, Git workflows, and Docker container deployment.`
  },
  {
    name: 'Dr. Michael Vance',
    email: 'michael.vance@ailabs.org',
    phone: '+1 (555) 345-6789',
    experienceYears: 6,
    skills: ['Python', 'FastAPI', 'Machine Learning', 'PyTorch', 'LLM', 'System Design', 'PostgreSQL', 'Docker', 'AWS', 'Redis'],
    education: 'Ph.D. in Artificial Intelligence (MIT)',
    certifications: ['AWS ML Specialty'],
    rawText: `Dr. Michael Vance
Email: michael.vance@ailabs.org
Experience: 6 years developing machine learning infrastructure and multi-agent AI systems.
Deep expertise in Python, PyTorch, LLMs, FastAPI microservices, PostgreSQL indexing, and scalable cloud architectures.`
  },
  {
    name: 'David Kim',
    email: 'david.kim@webdevs.net',
    phone: '+1 (555) 432-1098',
    experienceYears: 2,
    skills: ['JavaScript', 'HTML', 'CSS', 'React', 'SQL'],
    education: "Bachelor's in Information Technology",
    certifications: ['Web Developer Certificate'],
    rawText: `David Kim
Email: david.kim@webdevs.net
Experience: 2 years junior frontend developer.
Proficient in HTML, CSS, JavaScript, React basics, and basic SQL queries.`
  }
];
