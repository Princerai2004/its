import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import ScoreRadarChart from '../components/ScoreRadarChart';
import DimensionBar from '../components/DimensionBar';
import { AdaptiveActionBadge, RecommendationBadge } from '../components/StatusBadge';
import {
  Award,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Printer,
  ArrowLeft,
  Clock,
  Briefcase,
  FileText
} from 'lucide-react';

export default function CandidateReportPage() {
  const { sessionId } = useParams();
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!sessionId) return;
    setLoading(true);
    api.getReport(sessionId)
      .then(data => {
        setReportData(data);
      })
      .catch(err => {
        setError(err.message || 'Report not found');
      })
      .finally(() => setLoading(false));
  }, [sessionId]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-slate-900 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-xs font-medium text-slate-600">Compiling Evaluation Dossier...</p>
        </div>
      </div>
    );
  }

  if (error || !reportData) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-3">
          <AlertCircle className="w-8 h-8 text-amber-600 mx-auto" />
          <h2 className="text-base font-bold text-slate-800">Report Unavailable</h2>
          <p className="text-xs text-slate-500">{error || "Could not find an evaluation report for this session."}</p>
          <Link
            to="/recruiter"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-md text-xs font-semibold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Recruiter Dashboard</span>
          </Link>
        </div>
      </div>
    );
  }

  const { report, session, interview, responses } = reportData;
  const scores = report.scores_summary || {};

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 print:p-0 print:m-0">
      {/* Action Header */}
      <div className="flex items-center justify-between print:hidden">
        <Link
          to="/recruiter"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Dashboard</span>
        </Link>

        <button
          onClick={handlePrint}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-md text-xs font-semibold"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Print / PDF Export</span>
        </button>
      </div>

      {/* Main Dossier Card */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden print:border-none">
        {/* Top Header */}
        <div className="bg-slate-900 p-6 text-white border-b border-slate-800">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                ITS Candidate Evaluation Dossier • ID: {session.id}
              </div>
              <h1 className="text-2xl font-bold">{session.candidate_name}</h1>
              <p className="text-xs text-slate-400 mt-0.5">{session.candidate_email}</p>
            </div>

            <div className="text-right">
              <div className="text-xs text-slate-400">Target Role</div>
              <div className="text-sm font-semibold text-white mt-0.5">{interview?.title || session.interview_title}</div>
              <div className="mt-2 flex justify-end">
                <RecommendationBadge recommendation={report.recommendation} />
              </div>
            </div>
          </div>
        </div>

        {/* Score KPI Row */}
        <div className="p-6 border-b border-slate-200 bg-slate-50/50 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-lg border border-slate-200 text-center">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Composite Score</div>
            <div className="text-4xl font-extrabold text-slate-900 mt-1">
              {report.overall_score}
              <span className="text-sm font-normal text-slate-400">/100</span>
            </div>
            <div className="mt-2 text-[11px] text-slate-500 font-mono">
              AI Engine: {session.ai_mode.toUpperCase()}
            </div>
          </div>

          <div className="bg-white p-5 rounded-lg border border-slate-200 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Duration:</span>
              <span className="font-semibold text-slate-800">
                {session.start_time && session.end_time
                  ? `${Math.max(1, Math.round((new Date(session.end_time) - new Date(session.start_time)) / 60000))} mins`
                  : '15 mins'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Questions Probed:</span>
              <span className="font-semibold text-slate-800">{responses?.length || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Track Domain:</span>
              <span className="font-semibold text-slate-800 capitalize">{session.current_topic || 'Full-Stack'}</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-lg border border-slate-200 text-center flex flex-col justify-center">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Assessment Status</div>
            <div className="text-lg font-bold text-slate-900 mt-1">{report.recommendation}</div>
            <p className="text-[11px] text-slate-500 mt-1">Evaluated across all 5 technical dimensions</p>
          </div>
        </div>

        {/* Radar Chart & Dimension Progress Bars */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center border-b border-slate-200">
          <div>
            <h3 className="text-sm font-bold text-slate-900">5-Dimensional Competency Polygon</h3>
            <p className="text-xs text-slate-500 mb-4">Radar plot mapping candidate performance across all axes.</p>
            <ScoreRadarChart scores={scores} size={300} />
          </div>

          <div className="space-y-3.5">
            <h3 className="text-sm font-bold text-slate-900">Dimension Score Breakdown</h3>
            <p className="text-xs text-slate-500 mb-2">Normalized metrics out of 10.0.</p>

            <DimensionBar
              label="Correctness (Accuracy & Factuality)"
              score={scores.correctness || 0}
              color="sky"
            />
            <DimensionBar
              label="Relevance (Prompt Alignment)"
              score={scores.relevance || 0}
              color="indigo"
            />
            <DimensionBar
              label="Technical Depth (Internals & Mechanics)"
              score={scores.depth || 0}
              color="purple"
            />
            <DimensionBar
              label="Clarity (Communication & Structure)"
              score={scores.clarity || 0}
              color="emerald"
            />
            <DimensionBar
              label="Problem Solving (Complexity & Trade-offs)"
              score={scores.problem_solving || 0}
              color="amber"
            />
          </div>
        </div>

        {/* Strengths & Weaknesses */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4 border-b border-slate-200 bg-slate-50/30">
          <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-2">
            <h4 className="font-bold text-slate-900 text-xs flex items-center gap-1.5 uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Demonstrated Strengths</span>
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {report.strengths?.map((str, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-slate-400 font-bold">•</span>
                  <span>{str}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white p-4 rounded-lg border border-slate-200 space-y-2">
            <h4 className="font-bold text-slate-900 text-xs flex items-center gap-1.5 uppercase tracking-wider">
              <AlertCircle className="w-4 h-4 text-amber-600" />
              <span>Areas for Improvement</span>
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-700">
              {report.weaknesses?.map((weak, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-slate-400 font-bold">•</span>
                  <span>{weak}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Transcript */}
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Adaptive Trajectory Transcript</h3>
              <p className="text-xs text-slate-500">Record of questions, responses, and adaptive decisions.</p>
            </div>
            <span className="text-xs font-mono text-slate-500">
              {responses?.length} Questions
            </span>
          </div>

          <div className="space-y-4">
            {responses?.map((r, index) => (
              <div key={r.id || index} className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">Question {index + 1}</span>
                  <AdaptiveActionBadge action={r.adaptive_action_taken} />
                </div>

                <div className="bg-white p-2.5 rounded border border-slate-200 text-slate-900 font-medium">
                  {r.question_text}
                </div>

                <div className="p-2.5 rounded bg-slate-100 text-slate-700 leading-relaxed">
                  <span className="font-semibold text-slate-900 block mb-0.5">Candidate Answer:</span>
                  {r.answer_text}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-500">
                  <div>
                    Scores: C: <strong className="text-slate-700">{r.score_correctness}</strong> | 
                    R: <strong className="text-slate-700">{r.score_relevance}</strong> | 
                    D: <strong className="text-slate-700">{r.score_depth}</strong> | 
                    Cl: <strong className="text-slate-700">{r.score_clarity}</strong> | 
                    PS: <strong className="text-slate-700">{r.score_problem_solving}</strong>
                  </div>
                  {r.ai_feedback && (
                    <div className="text-slate-600">
                      <span className="font-medium text-slate-500">Evaluation:</span> {r.ai_feedback}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
