import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Bot, LogIn, User, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role === 'recruiter' || user.role === 'admin') {
        navigate('/recruiter');
      } else {
        navigate('/interview');
      }
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role) => {
    setError('');
    setLoading(true);
    const demoEmail = role === 'recruiter' ? 'recruiter@its.com' : 'candidate@its.com';
    const demoPass = 'password123';
    try {
      const user = await login(demoEmail, demoPass);
      if (user.role === 'recruiter' || user.role === 'admin') {
        navigate('/recruiter');
      } else {
        navigate('/interview');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center p-4 bg-slate-50">
      <div className="w-full max-w-sm bg-white p-6 rounded-xl border border-slate-200">
        <div className="text-center mb-5">
          <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center mx-auto mb-2 text-sm font-bold">
            <Bot className="w-4 h-4" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">Sign in to ITS</h2>
          <p className="text-xs text-slate-500 mt-0.5">Adaptive Technical Interview Platform</p>
        </div>

        {/* Demo Fast Login Buttons */}
        <div className="mb-4 p-3 bg-slate-50 rounded-lg border border-slate-200">
          <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider text-center mb-2">
            1-Click Demo Accounts
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleDemoLogin('recruiter')}
              className="py-1.5 px-2.5 text-xs font-medium text-slate-800 bg-white hover:bg-slate-100 border border-slate-200 rounded-md transition-colors"
            >
              Recruiter Demo
            </button>
            <button
              type="button"
              onClick={() => handleDemoLogin('candidate')}
              className="py-1.5 px-2.5 text-xs font-medium text-slate-800 bg-white hover:bg-slate-100 border border-slate-200 rounded-md transition-colors"
            >
              Candidate Demo
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-3.5 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900"
              placeholder="recruiter@its.com"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-1 focus:ring-slate-900"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>{loading ? 'Signing in...' : 'Sign In'}</span>
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-slate-500">
          Need an account?{' '}
          <Link to="/register" className="font-semibold text-slate-900 hover:underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}
