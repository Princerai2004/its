import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Key, Copy, Check, Terminal, ExternalLink, Code2 } from 'lucide-react';

export default function IaaSDocsPage() {
  const { user } = useAuth();
  const [copiedSection, setCopiedSection] = useState('');
  const apiKey = user?.api_key || 'its_live_recruiter_key_9999';
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5000';

  const copyToClipboard = (text, section) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(section);
    setTimeout(() => setCopiedSection(''), 2000);
  };

  const sampleCreatePayload = `{
  "interview_id": "int_fullstack_01",
  "candidate_name": "Jane Doe",
  "candidate_email": "jane.doe@example.com",
  "ai_mode": "mock"
}`;

  const sampleCreateResponse = `{
  "success": true,
  "message": "IaaS interview session provisioned successfully",
  "session_id": "id_xyz789",
  "embed_url": "${origin}/embed/id_xyz789",
  "embed_iframe_code": "<iframe src='${origin}/embed/id_xyz789' width='100%' height='700px' frameborder='0'></iframe>",
  "status": "pending"
}`;

  const sampleReportResponse = `{
  "success": true,
  "session_id": "id_xyz789",
  "candidate_name": "Jane Doe",
  "overall_score": 86.0,
  "recommendation": "Strong Hire",
  "scores_summary": {
    "correctness": 8.7,
    "relevance": 9.2,
    "depth": 8.3,
    "clarity": 8.7,
    "problem_solving": 8.2
  },
  "strengths": [
    "High proficiency in Relevance (9.2/10)",
    "High proficiency in Correctness (8.7/10)"
  ],
  "weaknesses": [
    "Could provide more concrete memory optimization metrics"
  ]
}`;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Developer API & IaaS Integration</h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
          Embed real-time adaptive AI technical interviews directly into your existing ATS, candidate portal, or HR workflow using REST endpoints and an embeddable widget.
        </p>
      </div>

      {/* API Key Banner */}
      <div className="bg-slate-900 text-white p-4 sm:p-5 rounded-xl flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[10px] font-mono uppercase text-slate-400 mb-0.5">
            Authentication Header
          </div>
          <div className="font-mono text-xs text-slate-200">
            x-api-key: <span className="text-sky-300 font-semibold">{apiKey}</span>
          </div>
        </div>

        <button
          onClick={() => copyToClipboard(apiKey, 'key')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-mono text-slate-200 border border-slate-700 transition-colors"
        >
          {copiedSection === 'key' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>Copy Key</span>
        </button>
      </div>

      {/* Endpoint 0: List Interviews */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-mono font-bold text-xs">
              GET
            </span>
            <span className="font-mono text-xs font-semibold text-slate-900">
              /api/v1/iaas/interviews
            </span>
          </div>
          <span className="text-xs text-slate-500">List Interview Tracks</span>
        </div>
        <p className="text-xs text-slate-600">
          Returns all configured interview tracks available to provision via the API.
        </p>
      </div>

      {/* Endpoint 1: Create Session */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-slate-900 text-white font-mono font-bold text-xs">
              POST
            </span>
            <span className="font-mono text-xs font-semibold text-slate-900">
              /api/v1/iaas/sessions/create
            </span>
          </div>
          <span className="text-xs text-slate-500">Provision Interview Session</span>
        </div>

        <p className="text-xs text-slate-600">
          Provisions a candidate session for a given track and returns the embed URL and iframe snippet.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div>
            <div className="flex justify-between items-center text-xs font-semibold text-slate-700 mb-1">
              <span>Request Body</span>
              <button
                onClick={() => copyToClipboard(sampleCreatePayload, 'req1')}
                className="text-[11px] text-slate-500 hover:text-slate-800 flex items-center gap-1"
              >
                {copiedSection === 'req1' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                <span>Copy</span>
              </button>
            </div>
            <pre className="bg-slate-950 text-slate-200 p-3.5 rounded-lg text-xs font-mono overflow-x-auto border border-slate-800">
              {sampleCreatePayload}
            </pre>
          </div>

          <div>
            <div className="flex justify-between items-center text-xs font-semibold text-slate-700 mb-1">
              <span>Response (201 Created)</span>
            </div>
            <pre className="bg-slate-950 text-slate-200 p-3.5 rounded-lg text-xs font-mono overflow-x-auto border border-slate-800">
              {sampleCreateResponse}
            </pre>
          </div>
        </div>
      </div>

      {/* Endpoint 2: Get Session Status */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-mono font-bold text-xs">
              GET
            </span>
            <span className="font-mono text-xs font-semibold text-slate-900">
              /api/v1/iaas/sessions/:id
            </span>
          </div>
          <span className="text-xs text-slate-500">Check Session Status</span>
        </div>
        <p className="text-xs text-slate-600">
          Returns current status (`pending`, `in_progress`, or `completed`), composite score, and whether a report is ready.
        </p>
      </div>

      {/* Endpoint 3: Get Session Report */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-mono font-bold text-xs">
              GET
            </span>
            <span className="font-mono text-xs font-semibold text-slate-900">
              /api/v1/iaas/sessions/:id/report
            </span>
          </div>
          <span className="text-xs text-slate-500">Retrieve Evaluation Dossier</span>
        </div>

        <p className="text-xs text-slate-600">
          Retrieves the candidate's 5-dimension scores, hiring recommendation, and question trajectory.
        </p>

        <div>
          <div className="flex justify-between items-center text-xs font-semibold text-slate-700 mb-1">
            <span>Response Payload</span>
            <button
              onClick={() => copyToClipboard(sampleReportResponse, 'rep1')}
              className="text-[11px] text-slate-500 hover:text-slate-800 flex items-center gap-1"
            >
              {copiedSection === 'rep1' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
              <span>Copy</span>
            </button>
          </div>
          <pre className="bg-slate-950 text-slate-200 p-3.5 rounded-lg text-xs font-mono overflow-x-auto border border-slate-800">
            {sampleReportResponse}
          </pre>
        </div>
      </div>

      {/* Embeddable Widget Snippet */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-2">
        <h2 className="text-sm font-bold text-slate-900">Embeddable Iframe Widget</h2>
        <p className="text-xs text-slate-600">
          Embed the interactive interview component inside your applicant management application:
        </p>

        <div className="bg-slate-950 text-sky-300 p-3 rounded-lg font-mono text-xs overflow-x-auto border border-slate-800">
          {`<iframe src="${origin}/embed/SESSION_ID" width="100%" height="700px" frameborder="0"></iframe>`}
        </div>
      </div>
    </div>
  );
}
