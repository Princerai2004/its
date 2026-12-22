import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { RecommendationBadge, SessionStatusBadge } from '../components/StatusBadge';
import {
  Plus,
  Key,
  Copy,
  Check,
  RefreshCw,
  Eye,
  Trash2
} from 'lucide-react';
import DimensionBar from '../components/DimensionBar';

export default function RecruiterDashboardPage() {
  const { user, refreshProfile } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copiedKey, setCopiedKey] = useState(false);
  const [regeneratingKey, setRegeneratingKey] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [sessList, intvList, summary] = await Promise.all([
        api.getSessions(),
        api.getInterviews(),
        api.getAnalyticsSummary()
      ]);
      setSessions(sessList);
      setInterviews(intvList);
      setAnalytics(summary);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const copyApiKey = () => {
    const key = user?.api_key || 'its_live_recruiter_key_9999';
    navigator.clipboard.writeText(key);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleRegenerateKey = async () => {
    if (!confirm('Regenerate API Key? Any integrations using the current key will be invalidated.')) return;
    setRegeneratingKey(true);
    try {
      await api.regenerateApiKey();
      await refreshProfile();
      alert('API Key updated successfully.');
    } catch (err) {
      alert(err.message);
    } finally {
      setRegeneratingKey(false);
    }
  };

  const handleDeleteInterview = async (id, title) => {
    if (!confirm(`Delete interview track "${title}" and its seed questions?`)) return;
    try {
      await api.deleteInterview(id);
      await loadData();
    } catch (err) {
      alert(err.message || 'Sign in as a recruiter/admin to delete interview tracks.');
    }
  };

  const isRecruiterOrAdmin = user && (user.role === 'recruiter' || user.role === 'admin');
  const dimAvg = analytics?.dimensionAverages || {};
  const recCounts = analytics?.recommendationCounts || {};

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Recruiter Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Recruiter Dashboard & Analytics
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time candidate session monitoring, adaptive scores, and IaaS keys
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            className="p-2 rounded-lg bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs"
            title="Refresh Data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Link
            to="/recruiter/new-interview"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Interview Track</span>
          </Link>
        </div>
      </div>

      {/* Analytics KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <div className="text-xs text-slate-500 font-medium">Total Sessions</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{analytics?.totalSessions || sessions.length}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <div className="text-xs text-slate-500 font-medium">Completed Evaluations</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{analytics?.completedSessions || 0}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <div className="text-xs text-slate-500 font-medium">Average Composite Score</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">
            {analytics?.totalReports > 0 ? `${analytics.averageOverallScore}%` : '—'}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <div className="text-xs text-slate-500 font-medium">Active Interview Tracks</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{interviews.length}</div>
        </div>
      </div>

      {/* 5-Dimension Platform Averages & Recommendation Summary */}
      {analytics?.totalReports > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 space-y-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Average Dimension Scores</h2>
              <p className="text-xs text-slate-500">Aggregated across {analytics.totalReports} completed evaluation report(s).</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
              <DimensionBar label="Correctness" score={dimAvg.correctness || 0} />
              <DimensionBar label="Relevance" score={dimAvg.relevance || 0} />
              <DimensionBar label="Depth" score={dimAvg.depth || 0} />
              <DimensionBar label="Clarity" score={dimAvg.clarity || 0} />
              <DimensionBar label="Problem Solving" score={dimAvg.problem_solving || 0} />
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Hiring Decisions</h2>
              <p className="text-xs text-slate-500">Recommendation breakdown</p>
            </div>
            <div className="space-y-2 text-xs">
              {Object.entries(recCounts).map(([label, count]) => (
                <div key={label} className="flex items-center justify-between py-1 border-b border-slate-100 last:border-0">
                  <span className="text-slate-600">{label}</span>
                  <span className="font-mono font-bold text-slate-900">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Recruiter IaaS API Key & ATS Integration Card */}
      <div className="bg-slate-900 rounded-xl p-5 text-white flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-mono text-slate-300">
            <Key className="w-3.5 h-3.5 text-slate-400" />
            <span>IaaS Integration API Key</span>
          </div>
          <p className="text-xs text-slate-400 leading-normal max-w-xl">
            Authenticate third-party ATS platforms to provision interview sessions and fetch structured 5-dimension reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 font-mono text-xs text-slate-200">
            <span>{user?.api_key || 'its_live_recruiter_key_9999'}</span>
            <button
              onClick={copyApiKey}
              className="p-1 hover:text-white transition-colors"
              title="Copy API Key"
            >
              {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          {isRecruiterOrAdmin && (
            <button
              type="button"
              onClick={handleRegenerateKey}
              disabled={regeneratingKey}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium text-xs transition-colors"
            >
              {regeneratingKey ? 'Rotating...' : 'Regenerate'}
            </button>
          )}

          <Link
            to="/ats-demo"
            className="px-3 py-1.5 rounded-lg bg-white text-slate-900 hover:bg-slate-100 font-semibold text-xs transition-colors"
          >
            Launch ATS Demo
          </Link>
        </div>
      </div>

      {/* Candidate Sessions Live Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <h2 className="text-sm font-bold text-slate-900">Candidate Evaluation Sessions</h2>
          <p className="text-xs text-slate-500">Live monitoring of interviews, dimension evaluations, and recommendations.</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-4">Candidate</th>
                <th className="py-2.5 px-4">Interview Track</th>
                <th className="py-2.5 px-4">AI Mode</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4">Composite Score</th>
                <th className="py-2.5 px-4">Recommendation</th>
                <th className="py-2.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sessions.map((sess) => (
                <tr key={sess.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2.5 px-4">
                    <div className="font-semibold text-slate-900">{sess.candidate_name}</div>
                    <div className="text-[11px] text-slate-400">{sess.candidate_email}</div>
                  </td>
                  <td className="py-2.5 px-4 text-slate-700">
                    {sess.interview_title || 'Software Engineer'}
                  </td>
                  <td className="py-2.5 px-4">
                    <span className="font-mono uppercase text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 font-medium">
                      {sess.ai_mode || 'mock'}
                    </span>
                  </td>
                  <td className="py-2.5 px-4">
                    <SessionStatusBadge status={sess.status} />
                  </td>
                  <td className="py-2.5 px-4">
                    {sess.overall_score ? (
                      <span className="font-bold text-slate-900">{sess.overall_score}%</span>
                    ) : (
                      <span className="text-slate-400">In Progress</span>
                    )}
                  </td>
                  <td className="py-2.5 px-4">
                    {sess.report?.recommendation ? (
                      <RecommendationBadge recommendation={sess.report.recommendation} />
                    ) : (
                      <span className="text-slate-400 text-[11px]">Pending</span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    {sess.status === 'completed' || sess.report ? (
                      <Link
                        to={`/report/${sess.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium text-xs"
                      >
                        <Eye className="w-3 h-3" />
                        <span>View Dossier</span>
                      </Link>
                    ) : (
                      <Link
                        to={`/interview?session=${sess.id}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs"
                      >
                        <span>Resume</span>
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Configured Interview Tracks Section */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Configured Technical Tracks</h2>
            <p className="text-xs text-slate-500">Domain-specific assessment templates with seed question banks.</p>
          </div>
          <Link
            to="/recruiter/new-interview"
            className="text-xs font-semibold text-slate-900 hover:underline flex items-center gap-1"
          >
            <Plus className="w-3 h-3" />
            <span>Add Track</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {interviews.map((intv) => (
            <div key={intv.id} className="p-4 rounded-lg border border-slate-200 bg-slate-50/40 space-y-2">
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-mono uppercase px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 font-medium">
                  {intv.topic}
                </span>
                <span className="text-slate-500 capitalize">{intv.difficulty_level}</span>
              </div>
              <h3 className="font-semibold text-slate-900 text-xs">{intv.title}</h3>
              <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">{intv.description}</p>
              <div className="pt-2 flex items-center justify-between text-xs border-t border-slate-200">
                <span className="text-slate-500">{intv.duration_minutes || 20} min • {intv.questionCount ?? 0} seed Q</span>
                <div className="flex items-center gap-2.5">
                  {isRecruiterOrAdmin && (
                    <button
                      type="button"
                      onClick={() => handleDeleteInterview(intv.id, intv.title)}
                      className="text-slate-400 hover:text-rose-600 transition-colors"
                      title="Delete Interview Track"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <Link
                    to={`/interview?track=${intv.id}`}
                    className="font-medium text-slate-900 hover:underline"
                  >
                    Test Track →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
