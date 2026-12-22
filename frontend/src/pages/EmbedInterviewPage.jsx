import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../services/api';
import { AdaptiveActionBadge, RecommendationBadge } from '../components/StatusBadge';
import {
  Send,
  RefreshCw,
  Info,
  CheckCircle2
} from 'lucide-react';

export default function EmbedInterviewPage() {
  const { sessionId } = useParams();
  const [session, setSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [answerText, setAnswerText] = useState('');
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (!sessionId) return;
    loadSession();
  }, [sessionId]);

  const loadSession = async () => {
    try {
      const data = await api.getSession(sessionId);
      setSession(data.session);
      setCurrentQuestion(data.session.current_question || '');

      if (data.session.status === 'completed') {
        setCompleted(true);
        if (data.report) setReport(data.report);
      }

      const msgs = [];
      data.responses.forEach(r => {
        msgs.push({ type: 'question', text: r.question_text });
        msgs.push({
          type: 'answer',
          text: r.answer_text,
          evaluation: {
            scores: {
              correctness: r.score_correctness,
              relevance: r.score_relevance,
              depth: r.score_depth,
              clarity: r.score_clarity,
              problem_solving: r.score_problem_solving
            },
            average_score: r.average_score,
            adaptive_action: r.adaptive_action_taken,
            feedback: r.ai_feedback
          }
        });
      });

      if (data.session.current_question && data.session.status !== 'completed') {
        msgs.push({ type: 'question', text: data.session.current_question });
      }

      setMessages(msgs);
    } catch (err) {
      setError(err.message || 'Failed to load session');
    }
  };

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (!answerText.trim() || !session || loading) return;

    const currentAnswer = answerText.trim();
    setAnswerText('');
    setLoading(true);

    const tempMessages = [
      ...messages,
      { type: 'answer', text: currentAnswer, loading: true }
    ];
    setMessages(tempMessages);

    try {
      const res = await api.submitAnswer(sessionId, currentAnswer);

      const updatedMessages = tempMessages.map((m, idx) => {
        if (idx === tempMessages.length - 1) {
          return {
            type: 'answer',
            text: currentAnswer,
            evaluation: res.evaluation
          };
        }
        return m;
      });

      if (res.is_interview_complete || !res.next_question) {
        setCompleted(true);
        setMessages(updatedMessages);
        finishAndNotify();
      } else {
        setCurrentQuestion(res.next_question);
        updatedMessages.push({ type: 'question', text: res.next_question });
        setMessages(updatedMessages);
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const finishAndNotify = async () => {
    try {
      const res = await api.finishSession(sessionId);
      setCompleted(true);
      setReport(res.report);

      // Notify parent ATS frame via postMessage
      if (window.parent) {
        window.parent.postMessage({
          type: 'ITS_INTERVIEW_COMPLETED',
          sessionId,
          report: res.report
        }, '*');
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (error) {
    return (
      <div className="p-4 text-center text-xs text-rose-700 bg-rose-50 rounded-lg m-3 border border-rose-200">
        {error}
      </div>
    );
  }

  if (!session) {
    return (
      <div className="p-6 text-center text-xs text-slate-500">
        Loading interview widget...
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-slate-50 font-sans p-3">
      {/* Widget Header */}
      <div className="bg-white px-3.5 py-2.5 rounded-lg border border-slate-200 flex items-center justify-between mb-2.5 shrink-0">
        <div>
          <div className="text-xs font-bold text-slate-900 leading-tight">{session.interview_title}</div>
          <div className="text-[10px] text-slate-500">{session.candidate_name} • Adaptive Technical Screening</div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
            ITS Widget
          </span>
          {!completed && (
            <button
              onClick={finishAndNotify}
              className="text-[11px] font-medium px-2 py-0.5 rounded text-slate-700 bg-white hover:bg-slate-50 border border-slate-300"
            >
              End
            </button>
          )}
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1 mb-2.5">
        {messages.map((msg, index) => {
          if (msg.type === 'question') {
            return (
              <div key={index} className="flex items-start gap-2 max-w-xl">
                <div className="w-6 h-6 rounded bg-slate-900 text-white flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-semibold">
                  AI
                </div>
                <div className="bg-white p-3 rounded-lg border border-slate-200 text-xs text-slate-800 leading-relaxed">
                  <div className="whitespace-pre-wrap">{msg.text}</div>
                </div>
              </div>
            );
          }

          return (
            <div key={index} className="flex flex-col items-end gap-1 max-w-xl ml-auto">
              <div className="flex items-start gap-2 flex-row-reverse">
                <div className="w-6 h-6 rounded bg-slate-200 text-slate-800 flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-semibold">
                  You
                </div>
                <div className="bg-slate-900 text-white p-3 rounded-lg text-xs leading-relaxed">
                  <div className="whitespace-pre-wrap">{msg.text}</div>
                </div>
              </div>

              {msg.loading ? (
                <div className="bg-white border border-slate-200 rounded-lg p-2 text-[11px] text-slate-600 flex items-center gap-1.5 mr-8">
                  <RefreshCw className="w-3 h-3 animate-spin text-slate-500" />
                  <span>Evaluating answer...</span>
                </div>
              ) : msg.evaluation && (
                <div className="bg-white border border-slate-200 rounded-lg p-2.5 w-full max-w-lg mr-8 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-700">
                      Score: {msg.evaluation.average_score}/10
                    </span>
                    <AdaptiveActionBadge action={msg.evaluation.adaptive_action} />
                  </div>
                  {msg.evaluation.feedback && (
                    <div className="flex items-start gap-1 text-[11px] text-slate-600 bg-slate-50 p-1.5 rounded border border-slate-100">
                      <Info className="w-3 h-3 text-slate-500 shrink-0 mt-0.5" />
                      <span>{msg.evaluation.feedback}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {completed && report && (
          <div className="p-3.5 rounded-lg bg-slate-900 text-white text-center space-y-1.5 my-2">
            <h4 className="text-xs font-bold">Interview Concluded</h4>
            <div className="text-[11px] text-slate-300">
              Score: <strong className="text-white">{report.overall_score}%</strong> • Recommendation: <strong className="text-white">{report.recommendation}</strong>
            </div>
            <p className="text-[10px] text-slate-400">
              Session metrics have been securely recorded.
            </p>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Answer Form */}
      {!completed && (
        <form onSubmit={handleSubmitAnswer} className="shrink-0 bg-white p-2 rounded-lg border border-slate-200 flex items-center gap-2">
          <input
            type="text"
            value={answerText}
            onChange={(e) => setAnswerText(e.target.value)}
            disabled={loading}
            placeholder="Type your answer..."
            className="flex-1 px-2.5 py-1.5 rounded-md border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900"
          />
          <button
            type="submit"
            disabled={loading || !answerText.trim()}
            className="px-3 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold disabled:opacity-40"
          >
            Send
          </button>
        </form>
      )}
    </div>
  );
}
