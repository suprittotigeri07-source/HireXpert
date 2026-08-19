'use client';

import React, { useState, useEffect } from 'react';
import {
  FileText,
  UserCheck,
  Award,
  Calendar,
  Activity,
  Cpu,
  Layers,
  CheckCircle2,
  AlertCircle,
  Clock,
  Send,
  Sliders,
  Database,
  RefreshCw,
  Zap,
  Building2,
  Mail,
  ChevronRight,
  Sparkles,
  Search,
  Filter
} from 'lucide-react';
import { sampleJDs, sampleCVs } from '@/lib/seedData';
import { JDSummary } from '@/lib/agents/jdSummarizerAgent';
import { MatchAnalysisResult, ParsedCandidateCV } from '@/lib/agents/recruitingAgent';
import { CandidateMatchRecord } from '@/lib/agents/shortlistingAgent';
import { InterviewInvitation } from '@/lib/agents/interviewSchedulerAgent';

export default function HireXpertDashboard() {
  const [activeTab, setActiveTab] = useState<'jd' | 'match' | 'shortlist' | 'scheduler' | 'system'>('jd');

  // Agent 1 State
  const [selectedJdId, setSelectedJdId] = useState<string>('jd_1');
  const [rawJdText, setRawJdText] = useState<string>(sampleJDs[0].rawText);
  const [jdTitleInput, setJdTitleInput] = useState<string>(sampleJDs[0].title);
  const [jdSummaryResult, setJdSummaryResult] = useState<JDSummary | null>(null);
  const [isJdLoading, setIsJdLoading] = useState<boolean>(false);

  // Agent 2 State
  const [selectedCvIndex, setSelectedCvIndex] = useState<number>(0);
  const [rawCvText, setRawCvText] = useState<string>(sampleCVs[0].rawText);
  const [candidateNameInput, setCandidateNameInput] = useState<string>(sampleCVs[0].name);
  const [candidateEmailInput, setCandidateEmailInput] = useState<string>(sampleCVs[0].email);
  const [matchResult, setMatchResult] = useState<{
    candidate: ParsedCandidateCV;
    matchAnalysis: MatchAnalysisResult;
    jdSummary: JDSummary;
  } | null>(null);
  const [isMatchLoading, setIsMatchLoading] = useState<boolean>(false);

  // Candidate Pool State for Agent 3
  const [candidatePool, setCandidatePool] = useState<CandidateMatchRecord[]>([]);
  const [shortlistThreshold, setShortlistThreshold] = useState<number>(80);

  // Agent 4 State
  const [selectedCandidateForSchedule, setSelectedCandidateForSchedule] = useState<CandidateMatchRecord | null>(null);
  const [interviewDate, setInterviewDate] = useState<string>('Friday, August 21, 2026');
  const [interviewTime, setInterviewTime] = useState<string>('10:00 AM - 11:00 AM EST');
  const [interviewFormat, setInterviewFormat] = useState<string>('Remote Video Interview (Google Meet)');
  const [interviewInviteResult, setInterviewInviteResult] = useState<InterviewInvitation | null>(null);
  const [sentInvitesList, setSentInvitesList] = useState<InterviewInvitation[]>([]);

  // System Design Metrics State
  const [systemMetrics, setSystemMetrics] = useState<{
    simulatedConcurrentUsers: number;
    requestsPerSecond: number;
    dbQueryLatencyMs: string;
    cacheHitRatioPercent: number;
    queueDepth: number;
    queueActiveWorkers: number;
    completedJobs: number;
  }>({
    simulatedConcurrentUsers: 19850,
    requestsPerSecond: 1420,
    dbQueryLatencyMs: '1.85',
    cacheHitRatioPercent: 94.2,
    queueDepth: 3,
    queueActiveWorkers: 2,
    completedJobs: 142,
  });
  const [isSimulatingLoad, setIsSimulatingLoad] = useState<boolean>(false);

  // Auto-run initial setup and candidate pool seeding
  useEffect(() => {
    // Run Agent 1 initial
    handleRunJdSummarizer();

    // Populate initial candidate pool
    const defaultPool: CandidateMatchRecord[] = [
      {
        id: 'c1',
        candidateName: 'Sarah Chen',
        candidateEmail: 'sarah.chen@techcorp.io',
        jobTitle: 'Senior Full Stack Engineer',
        overallScore: 92,
        skillScore: 95,
        expScore: 100,
        matchedSkills: ['React', 'Next.js', 'TypeScript', 'Node.js', 'PostgreSQL', 'Redis', 'System Design'],
        missingSkills: [],
        matchReason: 'Outstanding technical match with 5+ yrs experience and core skill alignment.',
        status: 'SHORTLISTED',
        createdAt: '2026-08-19 10:15',
      },
      {
        id: 'c2',
        candidateName: 'Alex Rivera',
        candidateEmail: 'alex.rivera@devstudio.com',
        jobTitle: 'Senior Full Stack Engineer',
        overallScore: 84,
        skillScore: 80,
        expScore: 90,
        matchedSkills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker'],
        missingSkills: ['Redis', 'System Design'],
        matchReason: 'Strong qualifications exceeding threshold. Recommended for technical interview.',
        status: 'SHORTLISTED',
        createdAt: '2026-08-19 11:30',
      },
      {
        id: 'c3',
        candidateName: 'Dr. Michael Vance',
        candidateEmail: 'michael.vance@ailabs.org',
        jobTitle: 'Lead AI System Architect',
        overallScore: 96,
        skillScore: 98,
        expScore: 100,
        matchedSkills: ['Python', 'FastAPI', 'Machine Learning', 'PyTorch', 'LLM', 'System Design', 'PostgreSQL'],
        missingSkills: [],
        matchReason: 'World-class AI architect with Ph.D. and multi-agent system mastery.',
        status: 'SHORTLISTED',
        createdAt: '2026-08-19 12:00',
      },
      {
        id: 'c4',
        candidateName: 'David Kim',
        candidateEmail: 'david.kim@webdevs.net',
        jobTitle: 'Senior Full Stack Engineer',
        overallScore: 58,
        skillScore: 50,
        expScore: 60,
        matchedSkills: ['React', 'JavaScript', 'SQL'],
        missingSkills: ['Next.js', 'TypeScript', 'Node.js', 'Redis', 'System Design'],
        matchReason: 'Below threshold score. Junior level experience background.',
        status: 'PENDING',
        createdAt: '2026-08-19 12:45',
      },
    ];
    setCandidatePool(defaultPool);
  }, []);

  // Poll system metrics periodically
  useEffect(() => {
    const interval = setInterval(() => {
      fetch('/api/system/metrics')
        .then((res) => res.json())
        .then((data) => {
          if (data.metrics) {
            setSystemMetrics(data.metrics);
          }
        })
        .catch(() => {});
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Handler: Select Predefined JD
  const handleSelectPredefinedJd = (id: string) => {
    const found = sampleJDs.find((j) => j.id === id);
    if (found) {
      setSelectedJdId(found.id);
      setJdTitleInput(found.title);
      setRawJdText(found.rawText);
    }
  };

  // Handler: Run Agent 1 (JD Summarizer)
  const handleRunJdSummarizer = async () => {
    setIsJdLoading(true);
    try {
      const res = await fetch('/api/agents/jd-summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: rawJdText, title: jdTitleInput }),
      });
      const data = await res.json();
      if (data.summary) {
        setJdSummaryResult(data.summary);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsJdLoading(false);
    }
  };

  // Handler: Select Predefined CV
  const handleSelectPredefinedCv = (index: number) => {
    const cv = sampleCVs[index];
    if (cv) {
      setSelectedCvIndex(index);
      setCandidateNameInput(cv.name);
      setCandidateEmailInput(cv.email);
      setRawCvText(cv.rawText);
    }
  };

  // Handler: Run Agent 2 (Recruiting Matcher)
  const handleRunCvMatch = async () => {
    setIsMatchLoading(true);
    try {
      const res = await fetch('/api/agents/cv-match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawCvText,
          candidateName: candidateNameInput,
          candidateEmail: candidateEmailInput,
          jdRawText: rawJdText,
          jdTitle: jdTitleInput,
        }),
      });
      const data = await res.json();
      if (data.matchAnalysis) {
        setMatchResult(data);

        // Add or update candidate in pool
        const newRecord: CandidateMatchRecord = {
          id: `c_${Date.now()}`,
          candidateName: data.candidate.name,
          candidateEmail: data.candidate.email,
          jobTitle: data.jdSummary.title,
          overallScore: data.matchAnalysis.overallScore,
          skillScore: data.matchAnalysis.skillScore,
          expScore: data.matchAnalysis.expScore,
          matchedSkills: data.matchAnalysis.matchedSkills,
          missingSkills: data.matchAnalysis.missingSkills,
          matchReason: data.matchAnalysis.matchReason,
          status: data.matchAnalysis.overallScore >= shortlistThreshold ? 'SHORTLISTED' : 'PENDING',
          createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
        };

        setCandidatePool((prev) => {
          const existsIndex = prev.findIndex((c) => c.candidateEmail === newRecord.candidateEmail);
          if (existsIndex >= 0) {
            const updated = [...prev];
            updated[existsIndex] = newRecord;
            return updated;
          }
          return [newRecord, ...prev];
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsMatchLoading(false);
    }
  };

  // Handler: Run Agent 4 (Interview Scheduler)
  const handleGenerateInterviewInvite = async () => {
    if (!selectedCandidateForSchedule) return;

    try {
      const res = await fetch('/api/agents/schedule-interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidateName: selectedCandidateForSchedule.candidateName,
          candidateEmail: selectedCandidateForSchedule.candidateEmail,
          jobTitle: selectedCandidateForSchedule.jobTitle,
          date: interviewDate,
          timeSlot: interviewTime,
          format: interviewFormat,
        }),
      });
      const data = await res.json();
      if (data.invite) {
        setInterviewInviteResult(data.invite);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handler: Confirm Send Interview Invite
  const handleConfirmSendInvite = () => {
    if (!interviewInviteResult) return;
    setSentInvitesList([interviewInviteResult, ...sentInvitesList]);

    // Update candidate pool status to SCHEDULED
    setCandidatePool((prev) =>
      prev.map((c) =>
        c.candidateEmail === interviewInviteResult.candidateEmail
          ? { ...c, status: 'SCHEDULED' }
          : c
      )
    );

    alert(`Interview Invitation successfully sent to ${interviewInviteResult.candidateEmail}!`);
    setInterviewInviteResult(null);
  };

  // Handler: Run 20k Users Load Simulation
  const handleRunLoadSimulation = async () => {
    setIsSimulatingLoad(true);
    try {
      await fetch('/api/system/metrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ simulatedLoad: 250 }),
      });
      // Spurt metrics
      setSystemMetrics((prev) => ({
        ...prev,
        simulatedConcurrentUsers: 20000,
        requestsPerSecond: 2450,
        queueDepth: prev.queueDepth + 25,
        completedJobs: prev.completedJobs + 15,
      }));
    } catch (err) {
      console.error(err);
    } finally {
      setTimeout(() => setIsSimulatingLoad(false), 1200);
    }
  };

  // Filter candidate pool by threshold
  const shortlistedCandidates = candidatePool.filter((c) => c.overallScore >= shortlistThreshold);

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Header Bar - Clean White Theme */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-xl shadow-md">
            HX
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900">HireXpert</h1>
              <span className="bg-slate-100 text-slate-700 text-xs font-semibold px-2.5 py-0.5 rounded border border-slate-300">
                Multi-Agent AI Platform
              </span>
            </div>
            <p className="text-xs text-slate-500">Enterprise High-Scale Recruitment Engine • Built for 20,000+ Users</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="hidden md:flex items-center space-x-2 text-xs bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-md">
            <Database className="w-3.5 h-3.5 text-blue-600" />
            <span className="text-slate-600">Storage:</span>
            <span className="font-semibold text-slate-900">PostgreSQL Memory</span>
          </div>

          <div className="hidden lg:flex items-center space-x-2 text-xs bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-md text-emerald-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-medium">20,000 Users Scale Target</span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col space-y-6">
        
        {/* Navigation Tabs - Crisp Light Styling */}
        <nav className="flex space-x-2 border-b border-slate-200 pb-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('jd')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg font-medium text-sm transition-all ${
              activeTab === 'jd'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>1. JD Summarizer</span>
          </button>

          <button
            onClick={() => setActiveTab('match')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg font-medium text-sm transition-all ${
              activeTab === 'match'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>2. CV Recruiting Matcher</span>
          </button>

          <button
            onClick={() => setActiveTab('shortlist')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg font-medium text-sm transition-all ${
              activeTab === 'shortlist'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>3. Shortlisting ({shortlistedCandidates.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('scheduler')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg font-medium text-sm transition-all ${
              activeTab === 'scheduler'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>4. Interview Scheduler</span>
          </button>

          <button
            onClick={() => setActiveTab('system')}
            className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg font-medium text-sm transition-all ${
              activeTab === 'system'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>5. System Design (20k Users)</span>
          </button>
        </nav>

        {/* TAB 1: JOB DESCRIPTION SUMMARIZER AGENT */}
        {activeTab === 'jd' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Input Column */}
            <div className="lg:col-span-6 bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center">1</span>
                  <h2 className="font-semibold text-slate-900">Job Description Ingestion</h2>
                </div>
                <span className="text-xs text-slate-500">Agent 1: JD Parser</span>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Predefined Job Templates</label>
                <div className="flex space-x-2">
                  {sampleJDs.map((j) => (
                    <button
                      key={j.id}
                      onClick={() => handleSelectPredefinedJd(j.id)}
                      className={`text-xs px-3 py-1.5 rounded-md border font-medium transition ${
                        selectedJdId === j.id
                          ? 'bg-blue-50 border-blue-500 text-blue-700'
                          : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {j.title}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Job Title</label>
                <input
                  type="text"
                  value={jdTitleInput}
                  onChange={(e) => setJdTitleInput(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Raw Job Description Text</label>
                <textarea
                  rows={9}
                  value={rawJdText}
                  onChange={(e) => setRawJdText(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-md p-3 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Paste job description requirements here..."
                ></textarea>
              </div>

              <button
                onClick={handleRunJdSummarizer}
                disabled={isJdLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-md text-sm flex items-center justify-center space-x-2 transition shadow-sm disabled:opacity-50"
              >
                {isJdLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>{isJdLoading ? 'Agent 1 Analyzing JD...' : 'Run Agent 1: Summarize Job Description'}</span>
              </button>
            </div>

            {/* Output Column */}
            <div className="lg:col-span-6 space-y-4">
              {jdSummaryResult ? (
                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
                  <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                    <div>
                      <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Agent 1 Extracted Summary</span>
                      <h3 className="text-lg font-bold text-slate-900 mt-1">{jdSummaryResult.title}</h3>
                      <p className="text-xs text-slate-500">{jdSummaryResult.department} Department</p>
                    </div>
                    <span className="bg-blue-50 border border-blue-200 text-blue-700 font-bold text-xs px-3 py-1 rounded-full">
                      Min Exp: {jdSummaryResult.minExperience}+ Years
                    </span>
                  </div>

                  {/* Summary Text Box */}
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-xs text-slate-700 leading-relaxed">
                    <p className="font-semibold text-slate-900 mb-1">Executive Summary:</p>
                    {jdSummaryResult.summaryText}
                  </div>

                  {/* Required Skills */}
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">Extracted Required Skills</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {jdSummaryResult.requiredSkills.map((skill, idx) => (
                        <span key={idx} className="bg-slate-100 text-slate-800 text-xs font-medium px-2.5 py-1 rounded-md border border-slate-200">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Responsibilities */}
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">Key Job Responsibilities</h4>
                    <ul className="space-y-1.5 text-xs text-slate-600">
                      {jdSummaryResult.responsibilities.map((resp, idx) => (
                        <li key={idx} className="flex items-start space-x-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                          <span>{resp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Qualifications */}
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1">Education & Qualifications</h4>
                    <p className="text-xs text-slate-600">{jdSummaryResult.qualifications.join(' • ')}</p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>Cached in LRU Memory • Agent Status: Ready</span>
                    <button
                      onClick={() => setActiveTab('match')}
                      className="text-blue-600 font-semibold hover:underline flex items-center space-x-1"
                    >
                      <span>Proceed to Agent 2 CV Matching</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-12 text-center text-slate-500 flex flex-col items-center justify-center space-y-3">
                  <FileText className="w-10 h-10 text-slate-400" />
                  <p className="text-sm font-medium">Click "Run Agent 1" to extract JD JSON summary.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: RECRUITING AGENT & CV MATCHING */}
        {activeTab === 'match' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Candidate Ingestion Input */}
            <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center">2</span>
                  <h2 className="font-semibold text-slate-900">Candidate CV Screening</h2>
                </div>
                <span className="text-xs text-slate-500">Agent 2: Recruiting Matcher</span>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Predefined Candidate Profiles</label>
                <div className="grid grid-cols-2 gap-2">
                  {sampleCVs.map((c, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSelectPredefinedCv(idx)}
                      className={`text-xs px-2.5 py-1.5 rounded-md border text-left font-medium transition truncate ${
                        selectedCvIndex === idx
                          ? 'bg-blue-50 border-blue-500 text-blue-700'
                          : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Candidate Name</label>
                  <input
                    type="text"
                    value={candidateNameInput}
                    onChange={(e) => setCandidateNameInput(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Candidate Email</label>
                  <input
                    type="email"
                    value={candidateEmailInput}
                    onChange={(e) => setCandidateEmailInput(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Raw CV Content</label>
                <textarea
                  rows={8}
                  value={rawCvText}
                  onChange={(e) => setRawCvText(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-md p-3 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                ></textarea>
              </div>

              <button
                onClick={handleRunCvMatch}
                disabled={isMatchLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-md text-sm flex items-center justify-center space-x-2 transition shadow-sm disabled:opacity-50"
              >
                {isMatchLoading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <UserCheck className="w-4 h-4" />
                )}
                <span>{isMatchLoading ? 'Agent 2 Scoring Candidate...' : 'Run Agent 2: Compute CV Match Score'}</span>
              </button>
            </div>

            {/* Analysis Output */}
            <div className="lg:col-span-7 space-y-4">
              {matchResult ? (
                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
                  {/* Top Match Score Banner */}
                  <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl p-4">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{matchResult.candidate.name}</h3>
                      <p className="text-xs text-slate-500">{matchResult.candidate.email} • {matchResult.candidate.experienceYears} Years Exp</p>
                    </div>

                    <div className="text-right">
                      <div className="text-xs text-slate-500 font-medium">Match Score</div>
                      <div
                        className={`text-2xl font-black ${
                          matchResult.matchAnalysis.overallScore >= shortlistThreshold
                            ? 'text-emerald-600'
                            : 'text-amber-600'
                        }`}
                      >
                        {matchResult.matchAnalysis.overallScore}%
                      </div>
                    </div>
                  </div>

                  {/* Score Components */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg text-center">
                      <span className="text-xs text-slate-500">Skill Score</span>
                      <div className="text-base font-bold text-slate-900">{matchResult.matchAnalysis.skillScore}%</div>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg text-center">
                      <span className="text-xs text-slate-500">Experience Math</span>
                      <div className="text-base font-bold text-slate-900">{matchResult.matchAnalysis.expScore}%</div>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 p-3 rounded-lg text-center">
                      <span className="text-xs text-slate-500">Education Score</span>
                      <div className="text-base font-bold text-slate-900">{matchResult.matchAnalysis.educationScore}%</div>
                    </div>
                  </div>

                  {/* Matched vs Missing Skills */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-emerald-50/50 border border-emerald-200 rounded-lg p-3">
                      <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wider mb-2">Matched Skills</h4>
                      <div className="flex flex-wrap gap-1">
                        {matchResult.matchAnalysis.matchedSkills.map((s, i) => (
                          <span key={i} className="bg-emerald-100 text-emerald-800 text-xs px-2 py-0.5 rounded font-medium">
                            ✓ {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="bg-amber-50/50 border border-amber-200 rounded-lg p-3">
                      <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-2">Missing Skills</h4>
                      <div className="flex flex-wrap gap-1">
                        {matchResult.matchAnalysis.missingSkills.length > 0 ? (
                          matchResult.matchAnalysis.missingSkills.map((s, i) => (
                            <span key={i} className="bg-amber-100 text-amber-800 text-xs px-2 py-0.5 rounded font-medium">
                              ✗ {s}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-emerald-700">None! All skills present.</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Agent Match Rationale */}
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1">Recruiting Agent Assessment</h4>
                    <p className="text-xs text-slate-700 leading-relaxed">{matchResult.matchAnalysis.matchReason}</p>
                  </div>

                  <div className="flex justify-end">
                    <button
                      onClick={() => setActiveTab('shortlist')}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-md text-xs flex items-center space-x-1 transition"
                    >
                      <span>View in Shortlist Dashboard</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-12 text-center text-slate-500 flex flex-col items-center justify-center space-y-3">
                  <UserCheck className="w-10 h-10 text-slate-400" />
                  <p className="text-sm font-medium">Select candidate and click "Run Agent 2" to compute CV match score.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: SHORTLISTING CANDIDATES (AGENT 3) */}
        {activeTab === 'shortlist' && (
          <div className="space-y-6">
            {/* Threshold Controls & Stats */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <Award className="w-5 h-5 text-blue-600" />
                  <h2 className="text-lg font-bold text-slate-900">Agent 3 Shortlisting Threshold Engine</h2>
                </div>
                <p className="text-xs text-slate-500">Filters candidates who meet or exceed defined match threshold (e.g. 80%).</p>
              </div>

              <div className="flex items-center space-x-6 bg-slate-50 border border-slate-200 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Sliders className="w-4 h-4 text-slate-600" />
                  <span className="text-xs font-semibold text-slate-700">Threshold:</span>
                  <input
                    type="range"
                    min={50}
                    max={95}
                    step={5}
                    value={shortlistThreshold}
                    onChange={(e) => setShortlistThreshold(Number(e.target.value))}
                    className="w-28 cursor-pointer accent-blue-600"
                  />
                  <span className="font-extrabold text-blue-600 text-sm">{shortlistThreshold}% Match</span>
                </div>

                <div className="border-l border-slate-300 pl-4 text-xs">
                  <span className="text-slate-500">Shortlisted Ratio:</span>
                  <span className="font-bold text-slate-900 ml-1">
                    {shortlistedCandidates.length} / {candidatePool.length} ({candidatePool.length > 0 ? Math.round((shortlistedCandidates.length / candidatePool.length) * 100) : 0}%)
                  </span>
                </div>
              </div>
            </div>

            {/* Candidates Table */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                <h3 className="font-bold text-slate-900 text-sm">Evaluated Candidate Pool</h3>
                <span className="text-xs text-slate-500">Sorted by Match Score</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-700">
                  <thead className="bg-slate-100 text-slate-600 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3">Candidate</th>
                      <th className="px-6 py-3">Role</th>
                      <th className="px-6 py-3">Match Score</th>
                      <th className="px-6 py-3">Key Strengths / Matched Skills</th>
                      <th className="px-6 py-3">Agent Status</th>
                      <th className="px-6 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {candidatePool.map((c) => {
                      const isShortlisted = c.overallScore >= shortlistThreshold;

                      return (
                        <tr key={c.id} className={isShortlisted ? 'bg-white hover:bg-slate-50/80' : 'bg-slate-50/50 text-slate-400'}>
                          <td className="px-6 py-4 font-medium">
                            <div className="font-bold text-slate-900 text-sm">{c.candidateName}</div>
                            <div className="text-slate-500 text-xs">{c.candidateEmail}</div>
                          </td>
                          <td className="px-6 py-4">{c.jobTitle}</td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                                isShortlisted
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                  : 'bg-slate-200 text-slate-600 border border-slate-300'
                              }`}
                            >
                              {c.overallScore}% Match
                            </span>
                          </td>
                          <td className="px-6 py-4 max-w-xs">
                            <div className="flex flex-wrap gap-1">
                              {c.matchedSkills.slice(0, 4).map((s, i) => (
                                <span key={i} className="bg-slate-100 text-slate-700 text-[10px] px-1.5 py-0.5 rounded border border-slate-200">
                                  {s}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            {c.status === 'SCHEDULED' ? (
                              <span className="bg-blue-100 text-blue-800 text-[11px] font-semibold px-2 py-0.5 rounded border border-blue-300">
                                Interview Scheduled
                              </span>
                            ) : isShortlisted ? (
                              <span className="bg-emerald-50 text-emerald-700 text-[11px] font-semibold px-2 py-0.5 rounded border border-emerald-300">
                                Shortlisted (≥{shortlistThreshold}%)
                              </span>
                            ) : (
                              <span className="bg-slate-100 text-slate-500 text-[11px] px-2 py-0.5 rounded">
                                Under Threshold
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right">
                            {isShortlisted && (
                              <button
                                onClick={() => {
                                  setSelectedCandidateForSchedule(c);
                                  setActiveTab('scheduler');
                                }}
                                className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-3 py-1.5 rounded text-xs transition"
                              >
                                Schedule Interview
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: INTERVIEW SCHEDULER AGENT (AGENT 4) */}
        {activeTab === 'scheduler' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Schedule Form */}
            <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center">4</span>
                  <h2 className="font-semibold text-slate-900">Interview Scheduler</h2>
                </div>
                <span className="text-xs text-slate-500">Agent 4: Email Automation</span>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Select Shortlisted Candidate</label>
                <select
                  value={selectedCandidateForSchedule?.id || ''}
                  onChange={(e) => {
                    const found = shortlistedCandidates.find((c) => c.id === e.target.value);
                    if (found) setSelectedCandidateForSchedule(found);
                  }}
                  className="w-full bg-white border border-slate-300 rounded-md px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">-- Choose Candidate --</option>
                  {shortlistedCandidates.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.candidateName} ({c.jobTitle} - {c.overallScore}%)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Proposed Interview Date</label>
                <input
                  type="text"
                  value={interviewDate}
                  onChange={(e) => setInterviewDate(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Time Slot</label>
                <input
                  type="text"
                  value={interviewTime}
                  onChange={(e) => setInterviewTime(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Meeting Format</label>
                <select
                  value={interviewFormat}
                  onChange={(e) => setInterviewFormat(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-md px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Remote Video Interview (Google Meet)">Remote Video Interview (Google Meet)</option>
                  <option value="Remote Technical Pair Programming (Zoom)">Remote Technical Pair Programming (Zoom)</option>
                  <option value="Onsite Technical Interview (HQ)">Onsite Technical Interview (HQ)</option>
                </select>
              </div>

              <button
                onClick={handleGenerateInterviewInvite}
                disabled={!selectedCandidateForSchedule}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-md text-sm flex items-center justify-center space-x-2 transition shadow-sm disabled:opacity-50"
              >
                <Mail className="w-4 h-4" />
                <span>Run Agent 4: Generate Personalized Email Invite</span>
              </button>
            </div>

            {/* Email Preview & Invitation Dispatch */}
            <div className="lg:col-span-7 space-y-4">
              {interviewInviteResult ? (
                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Generated Personalized Email Preview</span>
                    <span className="bg-emerald-50 text-emerald-700 text-xs px-2.5 py-0.5 rounded border border-emerald-200">
                      Ready to Dispatch
                    </span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 text-xs">
                    <div><span className="font-bold text-slate-700">To:</span> {interviewInviteResult.candidateEmail}</div>
                    <div><span className="font-bold text-slate-700">Subject:</span> {interviewInviteResult.emailSubject}</div>
                    <div className="pt-2 border-t border-slate-200 font-mono text-slate-800 whitespace-pre-wrap leading-relaxed">
                      {interviewInviteResult.emailBody}
                    </div>
                  </div>

                  <div className="flex justify-end space-x-3">
                    <button
                      onClick={() => setInterviewInviteResult(null)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium px-4 py-2 rounded text-xs transition"
                    >
                      Discard
                    </button>
                    <button
                      onClick={handleConfirmSendInvite}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-5 py-2 rounded text-xs flex items-center space-x-1.5 transition shadow-sm"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Send Interview Request Email</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-4">
                  <h3 className="text-sm font-bold text-slate-900">Sent Invitations History</h3>
                  {sentInvitesList.length > 0 ? (
                    <div className="space-y-3">
                      {sentInvitesList.map((invite, idx) => (
                        <div key={idx} className="bg-white border border-slate-200 p-4 rounded-lg flex items-center justify-between text-xs">
                          <div>
                            <div className="font-bold text-slate-900">{invite.candidateName}</div>
                            <div className="text-slate-500">{invite.candidateEmail} • {invite.jobTitle}</div>
                            <div className="text-slate-600 mt-1">{invite.interviewDate} @ {invite.timeSlot}</div>
                          </div>
                          <span className="bg-emerald-100 text-emerald-800 font-semibold px-2.5 py-1 rounded">
                            Sent ✓
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">No interview invites sent yet. Select a candidate and click "Run Agent 4".</p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 5: SYSTEM DESIGN & SCALABILITY HUB (20,000 USERS) */}
        {activeTab === 'system' && (
          <div className="space-y-6">
            {/* Header Telemetry Summary */}
            <div className="bg-slate-900 text-white rounded-xl p-6 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Activity className="w-5 h-5 text-emerald-400" />
                  <h2 className="text-lg font-bold text-white">System Architecture & Scalability Monitor</h2>
                </div>
                <p className="text-xs text-slate-400 max-w-xl">
                  Built to effortlessly support 20,000+ active recruiters & candidates using asynchronous task workers, LRU memory caching, token bucket rate limiting, and PostgreSQL connection pooling.
                </p>
              </div>

              <button
                onClick={handleRunLoadSimulation}
                disabled={isSimulatingLoad}
                className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-5 py-3 rounded-lg text-xs flex items-center justify-center space-x-2 transition shadow-md shrink-0 disabled:opacity-50"
              >
                <Zap className={`w-4 h-4 ${isSimulatingLoad ? 'animate-bounce' : ''}`} />
                <span>{isSimulatingLoad ? 'Simulating 20,000 User Burst Load...' : 'Simulate 20,000 Users Heavy Load'}</span>
              </button>
            </div>

            {/* Real-time Telemetry Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Simulated Active Users</span>
                  <UsersIcon className="w-4 h-4 text-blue-600" />
                </div>
                <div className="text-2xl font-black text-slate-900">
                  {systemMetrics.simulatedConcurrentUsers.toLocaleString()}
                </div>
                <div className="text-[11px] text-emerald-600 font-semibold">Target Capacity: 20,000 Users</div>
              </div>

              <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Throughput (RPS)</span>
                  <Zap className="w-4 h-4 text-amber-500" />
                </div>
                <div className="text-2xl font-black text-slate-900">
                  {systemMetrics.requestsPerSecond} req/s
                </div>
                <div className="text-[11px] text-slate-500">Sub-second response time</div>
              </div>

              <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>DB Latency (PostgreSQL)</span>
                  <Database className="w-4 h-4 text-blue-600" />
                </div>
                <div className="text-2xl font-black text-slate-900">
                  {systemMetrics.dbQueryLatencyMs} ms
                </div>
                <div className="text-[11px] text-emerald-600 font-semibold">Indexed Queries</div>
              </div>

              <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Cache Hit Ratio</span>
                  <Layers className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-black text-slate-900">
                  {systemMetrics.cacheHitRatioPercent}%
                </div>
                <div className="text-[11px] text-slate-500">LRU In-Memory Storage</div>
              </div>
            </div>

            {/* Deep System Design Architectural Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
                  <Cpu className="w-4 h-4 text-blue-600" />
                  <span>High Scalability System Design Principles</span>
                </h3>

                <div className="space-y-3 text-xs">
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                    <span className="font-bold text-slate-900">1. Asynchronous Task Worker Queues</span>
                    <p className="text-slate-600 mt-1">CV screening & multi-agent scoring tasks run non-blockingly via task queue pool to prevent event loop degradation under heavy traffic.</p>
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                    <span className="font-bold text-slate-900">2. Token Bucket Rate Limiting</span>
                    <p className="text-slate-600 mt-1">Sliding-window rate limiters prevent API abuse while serving 20,000 active concurrent connections seamlessly.</p>
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                    <span className="font-bold text-slate-900">3. PostgreSQL Indexing & Memory Persistence</span>
                    <p className="text-slate-600 mt-1">Composite B-Tree indexing on `(job_id, match_score)` allows instant sub-millisecond retrieval of top candidates.</p>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
                  <Layers className="w-4 h-4 text-emerald-600" />
                  <span>Task Queue Pipeline Telemetry</span>
                </h3>

                <div className="space-y-3 text-xs">
                  <div className="flex justify-between items-center p-3 bg-slate-50 border border-slate-200 rounded-lg">
                    <span className="text-slate-700">Queue Depth (Pending Jobs):</span>
                    <span className="font-bold text-slate-900">{systemMetrics.queueDepth}</span>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-slate-50 border border-slate-200 rounded-lg">
                    <span className="text-slate-700">Active Worker Threads:</span>
                    <span className="font-bold text-blue-600">{systemMetrics.queueActiveWorkers} Workers Running</span>
                  </div>

                  <div className="flex justify-between items-center p-3 bg-slate-50 border border-slate-200 rounded-lg">
                    <span className="text-slate-700">Completed Multi-Agent Jobs:</span>
                    <span className="font-bold text-emerald-600">{systemMetrics.completedJobs} Jobs</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

function UsersIcon(props: any) {
  return (
    <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 100 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  );
}
