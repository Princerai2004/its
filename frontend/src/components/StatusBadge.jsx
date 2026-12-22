import React from 'react';
import { ArrowDownRight, Compass, HelpCircle, Shuffle, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

export function AdaptiveActionBadge({ action }) {
  switch (action) {
    case 'dive_deeper':
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
          <ArrowDownRight className="w-3.5 h-3.5 text-emerald-700" />
          <span>Deep Dive</span>
        </span>
      );
    case 'simplify':
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
          <HelpCircle className="w-3.5 h-3.5 text-amber-700" />
          <span>Simplify Question</span>
        </span>
      );
    case 'follow_up':
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-sky-50 text-sky-800 border border-sky-200">
          <Compass className="w-3.5 h-3.5 text-sky-700" />
          <span>Follow-up</span>
        </span>
      );
    case 'topic_shift':
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-800 border border-slate-300">
          <Shuffle className="w-3.5 h-3.5 text-slate-600" />
          <span>Topic Shift</span>
        </span>
      );
    default:
      return null;
  }
}

export function RecommendationBadge({ recommendation }) {
  if (!recommendation) return null;

  if (recommendation.includes('Strong')) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-300">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
        <span>{recommendation}</span>
      </span>
    );
  }
  if (recommendation === 'Hire') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-semibold bg-sky-50 text-sky-800 border border-sky-300">
        <CheckCircle2 className="w-3.5 h-3.5 text-sky-600" />
        <span>Hire</span>
      </span>
    );
  }
  if (recommendation.includes('Lean') || recommendation.includes('Re-evaluate')) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-300">
        <Clock className="w-3.5 h-3.5 text-amber-600" />
        <span>{recommendation}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-300">
      <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
      <span>{recommendation}</span>
    </span>
  );
}

export function SessionStatusBadge({ status }) {
  if (status === 'completed') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
        <span>Completed</span>
      </span>
    );
  }
  if (status === 'in_progress') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-sky-50 text-sky-800 border border-sky-200">
        <span className="w-1.5 h-1.5 rounded-full bg-sky-600"></span>
        <span>In Progress</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">
      <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
      <span>Pending</span>
    </span>
  );
}
