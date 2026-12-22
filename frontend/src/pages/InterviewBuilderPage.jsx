import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { Plus, Trash2, ArrowLeft, Save } from 'lucide-react';

export default function InterviewBuilderPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [topic, setTopic] = useState('Full-Stack Web Development');
  const [difficultyLevel, setDifficultyLevel] = useState('medium');
  const [durationMinutes, setDurationMinutes] = useState(25);
  const [questions, setQuestions] = useState([
    {
      question_text: 'Can you describe the architectural differences between SQL relational databases and NoSQL document stores?',
      expected_answer: 'SQL enforces ACID schema and joins; NoSQL provides flexible schema, horizontal scaling and partition tolerance.'
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const addQuestionField = () => {
    setQuestions([
      ...questions,
      { question_text: '', expected_answer: '' }
    ]);
  };

  const removeQuestionField = (index) => {
    setQuestions(questions.filter((_, idx) => idx !== index));
  };

  const updateQuestion = (index, field, value) => {
    const updated = [...questions];
    updated[index][field] = value;
    setQuestions(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await api.createInterview({
        title,
        description,
        topic,
        difficulty_level: difficultyLevel,
        duration_minutes: durationMinutes,
        initial_questions: questions.filter(q => q.question_text.trim())
      });
      navigate('/recruiter');
    } catch (err) {
      setError(err.message || 'Failed to create interview');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <Link
        to="/recruiter"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Recruiter Dashboard</span>
      </Link>

      <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-5">
        <div className="border-b border-slate-200 pb-4">
          <h1 className="text-xl font-bold text-slate-900">Configure Technical Interview Track</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Define interview parameters, evaluation domains, and seed question bank.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Interview Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Senior Backend Engineer (Node.js & Distributed Systems)"
                required
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Domain / Topic</label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900 bg-white"
                >
                  <option value="javascript">JavaScript / TypeScript</option>
                  <option value="react">React & Modern UI</option>
                  <option value="backend">Backend & Node.js</option>
                  <option value="dsa">Data Structures & Algorithms</option>
                  <option value="system_design">System Design & Cloud</option>
                  <option value="Full-Stack Web Development">Full-Stack Web Development</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Difficulty Level</label>
                <select
                  value={difficultyLevel}
                  onChange={(e) => setDifficultyLevel(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900 bg-white"
                >
                  <option value="easy">Easy (Entry Level)</option>
                  <option value="medium">Medium (Mid-Level)</option>
                  <option value="hard">Hard (Senior / Staff)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Target Duration (Mins)</label>
                <input
                  type="number"
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  min="5"
                  max="120"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                placeholder="Scope and technical criteria evaluated in this track..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>
          </div>

          {/* Seed Question Bank */}
          <div className="pt-4 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-900">Seed Question Bank</h3>
                <p className="text-[11px] text-slate-500">
                  Initial questions for the interview. The engine will adapt dynamically from these.
                </p>
              </div>
              <button
                type="button"
                onClick={addQuestionField}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium"
              >
                <Plus className="w-3 h-3" />
                <span>Add Question</span>
              </button>
            </div>

            <div className="space-y-3">
              {questions.map((q, idx) => (
                <div key={idx} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">Question {idx + 1}</span>
                    {questions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeQuestionField(idx)}
                        className="text-slate-400 hover:text-rose-600 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div>
                    <input
                      type="text"
                      value={q.question_text}
                      onChange={(e) => updateQuestion(idx, 'question_text', e.target.value)}
                      placeholder="Question prompt..."
                      required
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900 bg-white"
                    />
                  </div>

                  <div>
                    <input
                      type="text"
                      value={q.expected_answer}
                      onChange={(e) => updateQuestion(idx, 'expected_answer', e.target.value)}
                      placeholder="Key criteria or concepts expected (optional)..."
                      className="w-full px-2.5 py-1.5 rounded-md border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900 bg-white"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 flex justify-end gap-2.5 border-t border-slate-200">
            <Link
              to="/recruiter"
              className="px-3.5 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-medium hover:bg-slate-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{loading ? 'Saving...' : 'Save & Publish Track'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
