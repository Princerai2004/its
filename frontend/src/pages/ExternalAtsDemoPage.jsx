import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { RecommendationBadge } from '../components/StatusBadge';
import {
  Briefcase,
  Play,
  RefreshCw,
  ExternalLink,
  CheckCircle2
} from 'lucide-react';

export default function ExternalAtsDemoPage() {
  const { user } = useAuth();
  const [apiKey, setApiKey] = useState(user?.api_key || 'its_live_recruiter_key_9999');
  const [candidateName, setCandidateName] = useState('Alex Morgan');
  const [candidateEmail, setCandidateEmail] = useState('alex.morgan@email.com');
  const [selectedRole, setSelectedRole] = useState('int_fullstack_01');
  const [sessionData, setSessionData] = useState(null);
  const [fetchingReport, setFetchingReport] = useState(false);
  const [atsReport, setAtsReport] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleMessage = (event) => {
      if (event.data?.type === 'ITS_INTERVIEW_COMPLETED') {
        fetchReport(event.data.sessionId);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [apiKey]);

  const handleProvisionInterview = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAtsReport(null);
    try {
      const res = await api.testIaaSSessionCreate(apiKey, {
        interview_id: selectedRole,
        candidate_name: candidateName,
        candidate_email: candidateEmail,
        ai_mode: 'mock'
      });
      setSessionData(res);
    } catch (err) {
      alert(err.message || 'IaaS Provisioning Failed. Please check API Key.');
    } finally {
      setLoading(false);
    }
  };

  const fetchReport = async (sessionIdToFetch) => {
    const id = sessionIdToFetch || sessionData?.session_id;
    if (!id) return;

    setFetchingReport(true);
    try {
      const res = await api.testIaaSGetReport(apiKey, id);
      setAtsReport(res);
    } catch (err) {
      alert(err.message || 'Report not yet available. Candidate may still be interviewing.');
    } finally {
      setFetchingReport(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* ATS Header Banner */}
      <div className="bg-slate-900 text-white p-5 rounded-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-0.5">
            Simulated Third-Party ATS Environment
          </div>
          <h1 className="text-xl font-bold">Acme Talent ATS (Partner Portal)</h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Demonstrates 3rd-party integration via authenticated REST API and an embedded widget iframe.
          </p>
        </div>

        <div className="bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 text-xs font-mono text-slate-300">
          Auth: <strong>{apiKey}</strong>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: ATS Candidate Management Card */}
        <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-slate-200 space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900">Applicant Tracking Record</h2>
            <p className="text-xs text-slate-500">Applicant: {candidateName || 'Unnamed Applicant'} (#ATS-8821)</p>
          </div>

          <form onSubmit={handleProvisionInterview} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">API Key (x-api-key)</label>
              <input
                type="text"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                required
                className="w-full px-2.5 py-1.5 text-xs font-mono rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Candidate Name</label>
              <input
                type="text"
                value={candidateName}
                onChange={(e) => setCandidateName(e.target.value)}
                required
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Candidate Email</label>
              <input
                type="email"
                value={candidateEmail}
                onChange={(e) => setCandidateEmail(e.target.value)}
                required
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Assessment Track</label>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-slate-900 bg-white"
              >
                <option value="int_fullstack_01">Full-Stack Software Engineer (React & Node.js)</option>
                <option value="int_dsa_02">Data Structures & Algorithms</option>
                <option value="int_sysdesign_03">Backend & Distributed Systems Architecture</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{loading ? 'Calling IaaS API...' : '1. Provision Session via ITS API'}</span>
            </button>
          </form>

          {/* ATS Actions once session provisioned */}
          {sessionData && (
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-slate-700 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Session <strong>{sessionData.session_id}</strong> provisioned.</span>
              </div>

              <button
                type="button"
                onClick={() => fetchReport()}
                disabled={fetchingReport}
                className="w-full py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors border border-slate-200"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${fetchingReport ? 'animate-spin' : ''}`} />
                <span>2. Fetch Report via API</span>
              </button>
            </div>
          )}

          {/* ATS View of Candidate Evaluation Report */}
          {atsReport && (
            <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700">Composite Score</span>
                <span className="text-sm font-bold text-slate-900">{atsReport.overall_score}%</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-slate-500">Recommendation:</span>
                <RecommendationBadge recommendation={atsReport.recommendation} />
              </div>

              <div className="space-y-1 pt-2 border-t border-slate-200 text-[11px] text-slate-600">
                <div className="flex justify-between">
                  <span>Correctness:</span>
                  <strong>{atsReport.scores_summary?.correctness}/10</strong>
                </div>
                <div className="flex justify-between">
                  <span>Relevance:</span>
                  <strong>{atsReport.scores_summary?.relevance}/10</strong>
                </div>
                <div className="flex justify-between">
                  <span>Depth:</span>
                  <strong>{atsReport.scores_summary?.depth}/10</strong>
                </div>
                <div className="flex justify-between">
                  <span>Clarity:</span>
                  <strong>{atsReport.scores_summary?.clarity}/10</strong>
                </div>
                <div className="flex justify-between">
                  <span>Problem Solving:</span>
                  <strong>{atsReport.scores_summary?.problem_solving}/10</strong>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Embedded Widget Iframe */}
        <div className="lg:col-span-7 bg-white p-5 rounded-xl border border-slate-200 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Embedded Candidate Widget</h2>
              <p className="text-xs text-slate-500">Simulated iframe host</p>
            </div>

            {sessionData && (
              <a
                href={`/embed/${sessionData.session_id}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-medium text-slate-700 hover:text-slate-900 flex items-center gap-1"
              >
                <span>Standalone Tab</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          {sessionData ? (
            <div className="border border-slate-300 rounded-lg overflow-hidden h-[580px] bg-slate-50">
              <iframe
                src={`/embed/${sessionData.session_id}`}
                title="Embedded ITS Interview"
                className="w-full h-full border-0"
              />
            </div>
          ) : (
            <div className="h-[360px] border border-dashed border-slate-200 rounded-lg flex flex-col items-center justify-center text-center p-6 text-slate-400">
              <p className="text-xs font-medium text-slate-600">No session provisioned</p>
              <p className="text-[11px] text-slate-400 max-w-xs mt-1">
                Fill out the applicant details on the left and click "Provision Session" to test the embedded iframe.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
