import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { AdaptiveActionBadge } from '../components/StatusBadge';
import {
  Send,
  Clock,
  ArrowRight,
  RefreshCw,
  Info
} from 'lucide-react';

export default function CandidateChatPage() {
  const { sessionId: paramSessionId } = useParams();
  const [searchParams] = useSearchParams();
  const querySessionId = searchParams.get('session');
  const queryTrackId = searchParams.get('track');
  const sessionId = paramSessionId || querySessionId;

  const { user } = useAuth();
  const navigate = useNavigate();

  const [session, setSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [answerText, setAnswerText] = useState('');
  const [loading, setLoading] = useState(false);
  const [starting, setStarting] = useState(false);
  const [aiMode, setAiMode] = useState('mock');
  const [candidateName, setCandidateName] = useState(user?.name || 'Candidate');
  const [candidateEmail, setCandidateEmail] = useState(user?.email || 'candidate@example.com');
  const [selectedInterviewId, setSelectedInterviewId] = useState('');
  const [availableInterviews, setAvailableInterviews] = useState([]);
  const [interviewFinished, setInterviewFinished] = useState(false);
  const [finalReportId, setFinalReportId] = useState(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (user) {
      setCandidateName(user.name || 'Candidate');
      setCandidateEmail(user.email || 'candidate@example.com');
    }
  }, [user]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  useEffect(() => {
    if (!session || session.status === 'completed' || interviewFinished) return;
    const interval = setInterval(() => {
      setElapsedSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [session, interviewFinished]);

  useEffect(() => {
    api.getInterviews().then(list => {
      setAvailableInterviews(list);
      if (list.length > 0) {
        const matched = queryTrackId && list.find(i => i.id === queryTrackId);
        if (matched) {
          setSelectedInterviewId(matched.id);
        } else if (!selectedInterviewId) {
          setSelectedInterviewId(list[0].id);
        }
      }
    }).catch(err => console.error(err));
  }, [queryTrackId]);

  useEffect(() => {
    if (sessionId) {
      loadSession(sessionId);
    }
  }, [sessionId]);

  const loadSession = async (id) => {
    try {
      setStarting(true);
      const data = await api.getSession(id);
      setSession(data.session);
      setCurrentQuestion(data.session.current_question || '');
      setAiMode(data.session.ai_mode || 'mock');

      if (data.session.status === 'completed') {
        setInterviewFinished(true);
        setFinalReportId(data.session.id);
      }

      const msgs = [];
      data.responses.forEach(r => {
        msgs.push({
          type: 'question',
          text: r.question_text
        });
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
            feedback: r.ai_feedback,
            engine: r.engine_used
          }
        });
      });

      if (data.session.current_question && data.session.status !== 'completed') {
        msgs.push({
          type: 'question',
          text: data.session.current_question
        });
      }

      setMessages(msgs);
    } catch (err) {
      console.error(err);
    } finally {
      setStarting(false);
    }
  };

  const handleStartInterview = async (e) => {
    e.preventDefault();
    if (!selectedInterviewId) return;

    setStarting(true);
    try {
      const res = await api.startSession({
        interview_id: selectedInterviewId,
        candidate_name: candidateName,
        candidate_email: candidateEmail,
        ai_mode: aiMode
      });

      setSession(res.session);
      setCurrentQuestion(res.first_question);
      setMessages([
        {
          type: 'question',
          text: res.first_question
        }
      ]);
    } catch (err) {
      alert(err.message || 'Failed to start interview');
    } finally {
      setStarting(false);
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
      {
        type: 'answer',
        text: currentAnswer,
        loading: true
      }
    ];
    setMessages(tempMessages);

    try {
      const res = await api.submitAnswer(session.id, currentAnswer);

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
        setMessages(updatedMessages);
        await handleFinishInterview();
      } else {
        setCurrentQuestion(res.next_question);
        updatedMessages.push({
          type: 'question',
          text: res.next_question
        });
        setMessages(updatedMessages);
      }
    } catch (err) {
      console.error(err);
      alert(err.message || 'Failed to evaluate answer');
    } finally {
      setLoading(false);
    }
  };

  const handleFinishInterview = async () => {
    if (!session) return;
    try {
      setLoading(true);
      const res = await api.finishSession(session.id);
      setInterviewFinished(true);
      setFinalReportId(session.id);
      setSession(prev => ({ ...prev, status: 'completed' }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatTimer = (secs) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${remainder.toString().padStart(2, '0')}`;
  };

  // If no session started yet, display configuration & start card
  if (!session) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white p-6 sm:p-8 rounded-xl border border-slate-200">
          <div className="border-b border-slate-200 pb-5 mb-6">
            <h1 className="text-xl font-bold text-slate-900">Technical Interview Setup</h1>
            <p className="text-xs text-slate-500 mt-1">Configure candidate details and technical evaluation track</p>
          </div>

          <form onSubmit={handleStartInterview} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Interview Track</label>
              <select
                value={selectedInterviewId}
                onChange={(e) => setSelectedInterviewId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900 bg-white"
                required
              >
                {availableInterviews.map((intv) => (
                  <option key={intv.id} value={intv.id}>
                    {intv.title} ({intv.topic} • {intv.difficulty_level})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Candidate Name</label>
                <input
                  type="text"
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Candidate Email</label>
                <input
                  type="email"
                  value={candidateEmail}
                  onChange={(e) => setCandidateEmail(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>
            </div>

            {/* AI Engine Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">AI Engine Mode</label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setAiMode('mock')}
                  className={`p-3 rounded-lg border text-left transition-all ${
                    aiMode === 'mock'
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="font-semibold text-xs">Autonomous Mock Engine</div>
                  <p className={`text-[11px] mt-0.5 leading-normal ${aiMode === 'mock' ? 'text-slate-300' : 'text-slate-500'}`}>
                    Self-contained heuristic engine with instant offline scoring.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setAiMode('gemini')}
                  className={`p-3 rounded-lg border text-left transition-all ${
                    aiMode === 'gemini'
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="font-semibold text-xs">Google Gemini LLM</div>
                  <p className={`text-[11px] mt-0.5 leading-normal ${aiMode === 'gemini' ? 'text-slate-300' : 'text-slate-500'}`}>
                    Live Gemini API evaluation with automatic Mock AI fallback.
                  </p>
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={starting}
                className="w-full py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <span>{starting ? 'Starting Session...' : 'Begin Interview Session'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-5 flex flex-col h-[calc(100vh-4.5rem)]">
      {/* Top Header Card */}
      <div className="bg-white px-4 py-3 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0 mb-3">
        <div>
          <div className="text-xs font-bold text-slate-900">{session.interview_title}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Candidate: <span className="font-medium text-slate-700">{session.candidate_name}</span> • Track: <span className="capitalize">{session.difficulty_level}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-xs font-mono">
            <Clock className="w-3 h-3 text-slate-500" />
            <span>{formatTimer(elapsedSeconds)}</span>
          </div>

          <div className="px-2 py-1 rounded-md bg-slate-100 text-slate-700 text-[11px] font-mono uppercase">
            {aiMode}
          </div>

          {!interviewFinished && (
            <button
              onClick={handleFinishInterview}
              disabled={loading}
              className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 transition-colors"
            >
              End Interview
            </button>
          )}
        </div>
      </div>

      {/* Main Chat Conversation Scroll Area */}
      <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 mb-3">
        {messages.map((msg, index) => {
          if (msg.type === 'question') {
            return (
              <div key={index} className="flex items-start gap-2.5 max-w-2xl">
                <div className="w-7 h-7 rounded-md bg-slate-900 text-white flex items-center justify-center shrink-0 text-xs font-semibold mt-0.5">
                  AI
                </div>
                <div className="bg-white p-3.5 rounded-lg border border-slate-200 text-xs text-slate-800 leading-relaxed">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                    Interviewer
                  </div>
                  <div className="whitespace-pre-wrap">{msg.text}</div>
                </div>
              </div>
            );
          }

          // Candidate Answer
          return (
            <div key={index} className="flex flex-col items-end gap-1.5 max-w-2xl ml-auto">
              <div className="flex items-start gap-2.5 flex-row-reverse">
                <div className="w-7 h-7 rounded-md bg-slate-200 text-slate-800 flex items-center justify-center shrink-0 text-xs font-semibold mt-0.5">
                  You
                </div>
                <div className="bg-slate-900 text-slate-100 p-3.5 rounded-lg text-xs leading-relaxed">
                  <div className="whitespace-pre-wrap">{msg.text}</div>
                </div>
              </div>

              {/* Evaluation Card after candidate answer */}
              {msg.loading ? (
                <div className="bg-white border border-slate-200 rounded-lg p-2.5 flex items-center gap-2 text-xs text-slate-600 mr-9">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-slate-600" />
                  <span>Evaluating answer across 5 dimensions...</span>
                </div>
              ) : msg.evaluation && (
                <div className="bg-white border border-slate-200 rounded-lg p-3.5 w-full max-w-xl mr-9 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-slate-500">Score:</span>
                      <span className="text-xs font-bold text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded">
                        {msg.evaluation.average_score}/10
                      </span>
                    </div>

                    <AdaptiveActionBadge action={msg.evaluation.adaptive_action} />
                  </div>

                  {/* 5 dimension micro badges */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 text-center text-[10px]">
                    <div className="p-1 rounded bg-slate-50 border border-slate-100">
                      <div className="text-slate-500">Correctness</div>
                      <div className="font-semibold text-slate-900">{msg.evaluation.scores.correctness}</div>
                    </div>
                    <div className="p-1 rounded bg-slate-50 border border-slate-100">
                      <div className="text-slate-500">Relevance</div>
                      <div className="font-semibold text-slate-900">{msg.evaluation.scores.relevance}</div>
                    </div>
                    <div className="p-1 rounded bg-slate-50 border border-slate-100">
                      <div className="text-slate-500">Depth</div>
                      <div className="font-semibold text-slate-900">{msg.evaluation.scores.depth}</div>
                    </div>
                    <div className="p-1 rounded bg-slate-50 border border-slate-100">
                      <div className="text-slate-500">Clarity</div>
                      <div className="font-semibold text-slate-900">{msg.evaluation.scores.clarity}</div>
                    </div>
                    <div className="p-1 rounded bg-slate-50 border border-slate-100">
                      <div className="text-slate-500">Problem Solving</div>
                      <div className="font-semibold text-slate-900">{msg.evaluation.scores.problem_solving}</div>
                    </div>
                  </div>

                  {/* Feedback insight */}
                  {msg.evaluation.feedback && (
                    <div className="flex items-start gap-1.5 text-xs text-slate-600 bg-slate-50 p-2 rounded border border-slate-200">
                      <Info className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                      <span>{msg.evaluation.feedback}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {interviewFinished && (
          <div className="my-5 p-5 rounded-xl bg-slate-900 text-white text-center space-y-3">
            <h3 className="text-base font-bold">Interview Completed</h3>
            <p className="text-xs text-slate-300 max-w-md mx-auto">
              Evaluation scores have been calculated and compiled into the candidate assessment report.
            </p>
            <div className="pt-1">
              <button
                onClick={() => navigate(`/report/${finalReportId || session.id}`)}
                className="px-4 py-2 rounded-lg bg-white text-slate-900 font-semibold text-xs hover:bg-slate-100 transition-colors inline-flex items-center gap-1.5"
              >
                <span>View Full Candidate Evaluation Report</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Answer Input Controls */}
      {!interviewFinished && (
        <form onSubmit={handleSubmitAnswer} className="shrink-0 bg-white p-3 rounded-xl border border-slate-200 space-y-2">
          <div className="flex items-center justify-between text-[11px] text-slate-500 px-0.5">
            <span>Enter your response (Shift+Enter for new line):</span>
            <span>{answerText.length} characters</span>
          </div>

          <div className="flex items-end gap-2">
            <textarea
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              placeholder="Explain your approach, technical rationale, and trade-offs..."
              rows={2}
              disabled={loading}
              className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900 resize-none"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmitAnswer(e);
                }
              }}
            />

            <button
              type="submit"
              disabled={loading || !answerText.trim()}
              className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-semibold transition-colors flex items-center gap-1 shrink-0"
              title="Submit Answer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
