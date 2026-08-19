# 🚀 HireXpert — Multi-Agent AI Recruitment Engine

<div align="center">

![HireXpert Banner](https://img.shields.io/badge/HireXpert-Multi--Agent%20AI%20Recruitment-7C3AED?style=for-the-badge&logo=react&logoColor=white)
![Version](https://img.shields.io/badge/version-1.0.0-brightgreen?style=for-the-badge)
![Build](https://img.shields.io/badge/build-passing-success?style=for-the-badge)
![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react)
![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?style=for-the-badge&logo=prisma)
![License](https://img.shields.io/badge/license-MIT-blue?style=for-the-badge)

**Enterprise-grade AI-powered recruitment platform built for 20,000+ concurrent users.**
Automates end-to-end hiring from Job Description analysis to Interview Scheduling via a 4-agent AI pipeline — with live LinkedIn candidate sourcing.

[Features](#-features) • [Tech Stack](#-tech-stack) • [Architecture](#-architecture) • [Setup](#-quick-start) • [LinkedIn Integration](#-linkedin-integration) • [API Reference](#-api-reference)

</div>

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🧠 **JD Summarizer Agent** | Parses raw Job Descriptions to extract required skills, min experience, qualifications |
| 🎯 **CV Recruiting Matcher** | Scores resumes against JDs with weighted skill/experience/education analysis |
| 🏆 **AI Shortlisting Engine** | Ranks candidates automatically above configurable threshold (default 80%) |
| 📅 **Interview Scheduler Agent** | Generates personalized email invitations for shortlisted candidates |
| 🔗 **LinkedIn HR Sourcing Hub** | Live LinkedIn profile URL → AI candidate matching & shortlisting in one click |
| ⚡ **System Design Metrics** | Built-in telemetry for 20k+ user load: rate limiting, task queues, caching, latency monitoring |
| 🔄 **Full Auto Pipeline** | One-click end-to-end pipeline: JD → CV → Shortlist → Interview invitation |

---

## 🛠 Tech Stack

### Frontend
- **React 18** — Component-driven UI
- **Vite 5** — Lightning-fast dev server & bundler
- **Tailwind CSS 3** — Utility-first styling
- **Lucide React** — Icon library

### Backend / API
- **Next.js 15 (App Router)** — API routes for agent endpoints
- **Prisma ORM** — Type-safe database client
- **SQLite** — Local development database

### AI Agents (Custom)
- `jdSummarizerAgent` — JD text parsing & skill extraction
- `recruitingAgent` — CV parsing & match scoring
- `shortlistingAgent` — Candidate ranking & threshold filtering
- `interviewSchedulerAgent` — Personalized invitation generation

### System Design Infrastructure
- **Rate Limiter** — Token bucket (20k user scale)
- **Task Queue** — Async job processing with worker pool
- **Cache Manager** — In-memory LRU caching for CV match results
- **LinkedIn Fetch API** — Live profile sourcing from LinkedIn URLs

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     HireXpert UI (React)                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │JD Parser │  │CV Matcher│  │Shortlist │  │Scheduler │   │
│  │ Agent 1  │  │ Agent 2  │  │ Agent 3  │  │ Agent 4  │   │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘   │
└───────┼─────────────┼─────────────┼──────────────┼─────────┘
        │             │             │              │
        ▼             ▼             ▼              ▼
┌─────────────────────────────────────────────────────────────┐
│                   Next.js API Routes                         │
│  /api/agents/jd-summarize    /api/agents/cv-match            │
│  /api/agents/shortlist       /api/agents/schedule-interview  │
│  /api/agents/linkedin-fetch  (Live LinkedIn profile API)     │
└─────────────────┬───────────────────────────────────────────┘
                  │
        ┌─────────┴──────────┐
        ▼                    ▼
 ┌────────────┐      ┌──────────────┐
 │   Prisma   │      │ Cache / Queue│
 │  SQLite DB │      │ Rate Limiter │
 └────────────┘      └──────────────┘
```

### AI Match Score Weighting
```
Overall Score = (Skill Match × 55%) + (Experience × 30%) + (Education × 15%)
Shortlist Threshold: >= 80% by default (configurable)
```

---

## 📁 Project Structure

```
HireXpert/
├── app/                          # Next.js App Router
│   ├── api/
│   │   └── agents/
│   │       ├── cv-match/         # CV + JD matching endpoint
│   │       ├── jd-summarize/     # JD Parser endpoint
│   │       ├── schedule-interview/  # Interview scheduler endpoint
│   │       ├── shortlist/        # Shortlisting endpoint
│   │       └── linkedin-fetch/   # 🔗 Live LinkedIn profile API
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                  # Next.js main page
│
├── src/                          # Vite React frontend
│   ├── App.jsx                   # Main application (5 tabs)
│   ├── main.jsx
│   ├── index.css
│   ├── seedData.js
│   ├── agents/
│   │   ├── jdSummarizerAgent.js  # Agent 1: JD Parser
│   │   ├── recruitingAgent.js    # Agent 2: CV Matcher
│   │   ├── shortlistingAgent.js  # Agent 3: Shortlister
│   │   └── interviewSchedulerAgent.js  # Agent 4: Scheduler
│   └── system-design/
│       ├── cacheManager.js
│       ├── rateLimiter.js
│       └── taskQueue.js
│
├── lib/
│   └── db.js                     # Prisma client singleton
│
├── prisma/
│   └── schema.prisma             # DB schema: Job, Candidate, Match, Schedule
│
├── index.html
├── vite.config.js
├── next.config.js
├── tailwind.config.js
├── package.json
└── README.md
```

---

## ⚡ Quick Start

### Prerequisites

```bash
node --version    # v18.x or above
npm --version     # v9.x or above
git --version     # any recent version
```

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/HireXpert.git
cd HireXpert
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Setup Environment Variables

Create a `.env.local` file in the project root:

```env
# Database
DATABASE_URL="file:./prisma/dev.db"

# LinkedIn OAuth (Required for live LinkedIn profile fetching)
LINKEDIN_CLIENT_ID="your_linkedin_client_id"
LINKEDIN_CLIENT_SECRET="your_linkedin_client_secret"
LINKEDIN_REDIRECT_URI="http://localhost:3000/api/auth/linkedin/callback"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"
```

### 4. Initialize the Database

```bash
npx prisma generate
npx prisma db push
```

### 5. Run Development Server

**React (Vite) Frontend:**
```bash
npm run dev
```
> Opens at: http://localhost:5173

**Next.js (API Routes Backend):**
```bash
npx next dev
```
> Opens at: http://localhost:3000

---

## 🔗 LinkedIn Integration

### Setup LinkedIn Developer App

1. Visit [LinkedIn Developer Portal](https://www.linkedin.com/developers/)
2. Create a new app and add your organization
3. Under **Products**, enable:
   - Sign In with LinkedIn using OpenID Connect
   - Share on LinkedIn (for job posting)
4. Add Redirect URI:
   ```
   http://localhost:3000/api/auth/linkedin/callback
   ```
5. Copy your `Client ID` and `Client Secret` into `.env.local`

### How LinkedIn Sourcing Works

```
HR enters LinkedIn Profile URL
         │
         ▼
POST /api/agents/linkedin-fetch
         │
         ▼
Live profile metadata extracted (name, headline, skills)
         │
         ▼
Passed to recruitingAgent → parseCandidateCV()
         │
         ▼
Matched against active Job Description → calculateMatchScore()
         │
         ▼
Match score computed → candidate added to shortlist pool
         │
         ▼
HR can schedule interview with one click
```

> **Note:** Due to LinkedIn's rate limiting and authentication requirements, full live scraping requires OAuth 2.0 access. The app gracefully extracts profile info from URL patterns and pasted profile text when full API access is unavailable.

---

## 📡 API Reference

### POST `/api/agents/cv-match`
Match a candidate CV against a Job Description.

**Request:**
```json
{
  "rawCvText": "John Doe\nEmail: john@dev.io\nSkills: React, Node.js...",
  "candidateName": "John Doe",
  "candidateEmail": "john@dev.io",
  "jdRawText": "Looking for a Senior Full Stack Engineer with 4+ years...",
  "jdTitle": "Senior Full Stack Engineer"
}
```

**Response:**
```json
{
  "success": true,
  "candidate": { "name": "John Doe", "skills": ["React", "Node.js"], "experienceYears": 5 },
  "matchAnalysis": { "overallScore": 87, "skillScore": 90, "matchedSkills": ["React", "Node.js"] },
  "jdSummary": { "title": "Senior Full Stack Engineer", "minExperience": 4 }
}
```

---

### POST `/api/agents/linkedin-fetch`
Fetch and parse a live LinkedIn candidate profile.

**Request:**
```json
{
  "linkedInUrl": "https://www.linkedin.com/in/john-doe-dev",
  "rawProfileText": "Optional: paste LinkedIn About/Experience text here"
}
```

**Response:**
```json
{
  "success": true,
  "profile": {
    "name": "John Doe",
    "email": "johndoe@linkedin.com",
    "linkedInUrl": "https://www.linkedin.com/in/john-doe-dev",
    "headline": "Senior Software Engineer at TechCorp",
    "rawText": "...",
    "fetchedAt": "2026-08-19T14:00:00.000Z"
  }
}
```

---

### POST `/api/agents/shortlist`
Evaluate and shortlist candidates from a pool.

**Request:**
```json
{
  "candidates": [...],
  "thresholdPercent": 80
}
```

---

### POST `/api/agents/schedule-interview`
Generate a personalized interview invitation email.

**Request:**
```json
{
  "candidateName": "John Doe",
  "candidateEmail": "john@dev.io",
  "jobTitle": "Senior Full Stack Engineer",
  "interviewDate": "Friday, August 21, 2026",
  "timeSlot": "10:00 AM - 11:00 AM EST",
  "format": "Remote Video Interview (Google Meet)"
}
```

---

## 🗄 Database Schema (Prisma)

```prisma
model JobDescription {
  id             String           @id @default(uuid())
  title          String
  rawText        String
  requiredSkills String
  minExperience  Int
  status         String           @default("ACTIVE")
  matches        CandidateMatch[]
}

model Candidate {
  id              String           @id @default(uuid())
  name            String
  email           String           @unique
  rawCvText       String
  parsedSkills    String
  experienceYears Int
  matches         CandidateMatch[]
}

model CandidateMatch {
  id           String         @id @default(uuid())
  jobId        String
  candidateId  String
  overallScore Float
  skillScore   Float
  status       String         @default("PENDING")
  job          JobDescription @relation(fields: [jobId], references: [id])
  candidate    Candidate      @relation(fields: [candidateId], references: [id])
}

model InterviewSchedule {
  id            String @id @default(uuid())
  matchId       String
  candidateName String
  interviewDate String
  meetingLink   String
  status        String @default("SENT")
}
```

---

## 🧪 Testing

Run build validation:
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch:
   ```bash
   git checkout -b feature/my-feature
   ```
3. Commit your changes:
   ```bash
   git commit -m "feat: add my feature"
   ```
4. Push to the branch:
   ```bash
   git push origin feature/my-feature
   ```
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License**.

---

## 👤 Author

**Suprit Totiger**
- LinkedIn: [linkedin.com/in/suprittotiger](https://www.linkedin.com/in/suprittotiger)
- GitHub: [github.com/suprittotigeri07](https://github.com/suprittotigeri07)

---

<div align="center">
Built with ❤️ using React, Next.js & Multi-Agent AI • HireXpert 2026
</div>
