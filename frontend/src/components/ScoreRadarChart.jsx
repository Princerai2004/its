import React from 'react';

export default function ScoreRadarChart({ scores = {}, size = 300 }) {
  const dimensions = [
    { key: 'correctness', label: 'Correctness' },
    { key: 'relevance', label: 'Relevance' },
    { key: 'depth', label: 'Depth' },
    { key: 'clarity', label: 'Clarity' },
    { key: 'problem_solving', label: 'Problem Solving' },
  ];

  const center = size / 2;
  const radius = (size / 2) - 45;
  const numSides = dimensions.length;
  const angleStep = (Math.PI * 2) / numSides;

  // Grid levels (20%, 40%, 60%, 80%, 100%)
  const levels = [2, 4, 6, 8, 10];

  const getCoordinates = (index, value) => {
    const angle = index * angleStep - Math.PI / 2;
    const r = (value / 10) * radius;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return { x, y };
  };

  // Polygon points for candidate scores
  const scorePoints = dimensions.map((d, i) => {
    const val = Math.min(10, Math.max(0, scores[d.key] || 0));
    const { x, y } = getCoordinates(i, val);
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="flex flex-col items-center justify-center">
      <svg width={size} height={size} className="overflow-visible">
        {/* Background web polygons */}
        {levels.map((lvl) => {
          const points = dimensions.map((_, i) => {
            const { x, y } = getCoordinates(i, lvl);
            return `${x},${y}`;
          }).join(' ');

          return (
            <polygon
              key={lvl}
              points={points}
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="1"
              strokeDasharray={lvl === 10 ? 'none' : '2 2'}
            />
          );
        })}

        {/* Spokes from center */}
        {dimensions.map((d, i) => {
          const { x, y } = getCoordinates(i, 10);
          return (
            <line
              key={d.key}
              x1={center}
              y1={center}
              x2={x}
              y2={y}
              stroke="#e2e8f0"
              strokeWidth="1"
            />
          );
        })}

        {/* Data polygon */}
        <polygon
          points={scorePoints}
          fill="rgba(15, 23, 42, 0.08)"
          stroke="#0f172a"
          strokeWidth="2"
        />

        {/* Data points */}
        {dimensions.map((d, i) => {
          const val = Math.min(10, Math.max(0, scores[d.key] || 0));
          const { x, y } = getCoordinates(i, val);
          return (
            <circle
              key={d.key}
              cx={x}
              cy={y}
              r="3.5"
              fill="#0f172a"
              stroke="#ffffff"
              strokeWidth="1.5"
            />
          );
        })}

        {/* Axis Labels */}
        {dimensions.map((d, i) => {
          const { x, y } = getCoordinates(i, 11.8);
          const scoreVal = scores[d.key] ? `${scores[d.key]}/10` : '-';
          return (
            <g key={d.key}>
              <text
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="central"
                className="text-[11px] font-medium fill-slate-600 select-none"
              >
                {d.label}
              </text>
              <text
                x={x}
                y={y + 13}
                textAnchor="middle"
                dominantBaseline="central"
                className="text-[10px] font-bold fill-slate-900 select-none"
              >
                {scoreVal}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
