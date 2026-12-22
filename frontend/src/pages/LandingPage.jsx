import React from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  Cpu,
  Layers,
  ArrowRight,
  ShieldCheck,
  Code2,
  BarChart3,
  ExternalLink,
  Target,
  Shuffle,
  Compass,
  ArrowDownRight,
  HelpCircle,
  CheckCircle2,
  Activity
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-white py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700 mb-6">
              <Activity className="w-3.5 h-3.5 text-sky-600" />
              <span>Real-Time Adaptive Technical Interview Platform</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
              Adaptive AI technical screening for modern engineering teams.
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              Replace static, fixed-question assessments with an intelligent conversational interviewer. ITS evaluates answers across five technical dimensions in real time and branches dynamically based on candidate competence.
            </p>

            {/* Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/interview"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors shadow-sm"
              >
                <span>Launch Candidate Interview</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/recruiter"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 transition-colors"
              >
                <BarChart3 className="w-3.5 h-3.5 text-slate-600" />
                <span>Recruiter Dashboard</span>
              </Link>
              <Link
                to="/ats-demo"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                <Code2 className="w-3.5 h-3.5 text-slate-600" />
                <span>ATS Embed Demo</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Evaluation Dimensions Section */}
      <section className="py-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Scoring Engine</p>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">Five-Dimensional Answer Evaluation</h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1.5 max-w-2xl">
            Each candidate response is scored on five distinct axes to build a balanced, comprehensive profile.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <span className="text-xs font-mono font-semibold text-slate-400">01</span>
            <h3 className="font-semibold text-slate-900 text-sm mt-2">Correctness</h3>
            <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
              Technical correctness, factual precision, and accurate syntax.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <span className="text-xs font-mono font-semibold text-slate-400">02</span>
            <h3 className="font-semibold text-slate-900 text-sm mt-2">Relevance</h3>
            <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
              Direct alignment with the question without off-topic filler.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <span className="text-xs font-mono font-semibold text-slate-400">03</span>
            <h3 className="font-semibold text-slate-900 text-sm mt-2">Technical Depth</h3>
            <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
              Internal mechanisms, memory management, and runtime execution.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <span className="text-xs font-mono font-semibold text-slate-400">04</span>
            <h3 className="font-semibold text-slate-900 text-sm mt-2">Clarity</h3>
            <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
              Structural articulation, concise explanation, and readability.
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <span className="text-xs font-mono font-semibold text-slate-400">05</span>
            <h3 className="font-semibold text-slate-900 text-sm mt-2">Problem Solving</h3>
            <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
              Complexity analysis, trade-off awareness, and edge-case coverage.
            </p>
          </div>
        </div>
      </section>

      {/* Adaptive Logic Section */}
      <section className="py-16 bg-white border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Adaptive Decisioning</p>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">Real-Time Interview Actions</h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1.5 max-w-2xl">
              The conversation adapts its path dynamically after evaluating every single response.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/50">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center mb-3">
                <ArrowDownRight className="w-4 h-4" />
              </div>
              <h3 className="font-semibold text-slate-900 text-sm">Deep Dive</h3>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Probes advanced architectural internals and optimization when strong domain mastery is detected.
              </p>
            </div>

            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/50">
              <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center mb-3">
                <HelpCircle className="w-4 h-4" />
              </div>
              <h3 className="font-semibold text-slate-900 text-sm">Simplify Question</h3>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Breaks questions down to fundamental concepts if a candidate provides an incomplete or shallow response.
              </p>
            </div>

            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/50">
              <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-800 flex items-center justify-center mb-3">
                <Compass className="w-4 h-4" />
              </div>
              <h3 className="font-semibold text-slate-900 text-sm">Follow-up</h3>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Asks targeted clarifications about trade-offs, edge cases, or missing operational mechanics.
              </p>
            </div>

            <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/50">
              <div className="w-8 h-8 rounded-lg bg-slate-200 text-slate-800 flex items-center justify-center mb-3">
                <Shuffle className="w-4 h-4" />
              </div>
              <h3 className="font-semibold text-slate-900 text-sm">Topic Shift</h3>
              <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                Transitions to the next evaluation module when the current domain has been sufficiently explored.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Dual AI & IaaS Architecture Section */}
      <section className="py-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Engine Flexibility</p>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">Dual AI Engine Architecture</h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                The platform is designed to run seamlessly with or without external cloud LLM dependencies.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="p-4 rounded-xl bg-white border border-slate-200">
                <h4 className="font-semibold text-slate-900 text-sm">Google Gemini LLM Engine</h4>
                <p className="text-xs text-slate-600 mt-1">
                  Powered by the official Gemini 1.5 API for dynamic comprehension and structured JSON evaluation.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-slate-200">
                <h4 className="font-semibold text-slate-900 text-sm">Autonomous Heuristic Mock Engine</h4>
                <p className="text-xs text-slate-600 mt-1">
                  Self-contained rule and keyword engine providing offline scoring, instant responses, and zero API cost.
                </p>
              </div>
            </div>
          </div>

          {/* IaaS Integration Block */}
          <div className="bg-slate-900 text-slate-200 p-6 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-xs font-mono text-slate-300">Interview-as-a-Service (IaaS)</span>
              <span className="text-[10px] font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                REST API & iframe
              </span>
            </div>

            <div className="mt-4 font-mono text-xs space-y-2 text-slate-400">
              <p className="text-slate-500">// 1. Provision interview session via API Key</p>
              <p className="text-slate-200">POST /api/v1/iaas/sessions/create</p>
              <div className="bg-slate-950 p-3 rounded-lg text-[11px] text-slate-300 border border-slate-800">
                <pre>{`{\n  "interview_id": "int_fullstack_01",\n  "candidate_name": "Jane Doe"\n}`}</pre>
              </div>

              <p className="text-slate-500 pt-2">// 2. Embed widget directly into any ATS</p>
              <div className="bg-slate-950 p-3 rounded-lg text-[11px] text-sky-400 border border-slate-800 overflow-x-auto">
                <code>{`<iframe src="http://localhost:5000/embed/:id" width="100%" height="700px" />`}</code>
              </div>

              <p className="text-slate-500 pt-2">// 3. Retrieve structured 5-dimension report</p>
              <p className="text-slate-200">GET /api/v1/iaas/sessions/:id/report</p>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-800">
              <Link
                to="/iaas-docs"
                className="text-xs text-sky-400 hover:text-sky-300 font-medium inline-flex items-center gap-1.5"
              >
                <span>Read API Documentation</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            <p className="font-semibold text-slate-800">ITS — Interview Tracking System</p>
            <p className="text-slate-500 mt-0.5">Real-Time Adaptive AI Interview-as-a-Service Platform</p>
          </div>
          <div className="flex gap-4">
            <Link to="/interview" className="hover:text-slate-900">Take Interview</Link>
            <Link to="/recruiter" className="hover:text-slate-900">Recruiter Portal</Link>
            <Link to="/iaas-docs" className="hover:text-slate-900">IaaS Docs</Link>
            <Link to="/ats-demo" className="hover:text-slate-900">ATS Demo</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
