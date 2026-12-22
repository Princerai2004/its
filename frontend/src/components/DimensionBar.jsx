import React from 'react';

export default function DimensionBar({ label, score, description }) {
  const percent = Math.min(100, Math.max(0, (score / 10) * 100));

  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center text-xs">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="font-mono font-semibold text-slate-900">
          {score}/10
        </span>
      </div>
      <div className="w-full bg-slate-100 rounded h-1.5 overflow-hidden">
        <div
          className="h-full rounded bg-slate-900 transition-all duration-500 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
      {description && <p className="text-[10px] text-slate-500">{description}</p>}
    </div>
  );
}
