import React from 'react';
import type { SkillEvaluationCategory } from '@/lib/assessments/career-frameworks';

export interface SkillAxis {
  label: string;
  value: number | null;
  previousValue?: number | null;
  category?: SkillEvaluationCategory;
}

export function SkillRadarChart({
  axes,
  selectedLabel,
  onSelect,
  showComparison = false,
}: {
  axes: SkillAxis[];
  selectedLabel?: string | null;
  onSelect?: (label: string) => void;
  showComparison?: boolean;
}) {
  if (axes.length < 3) return null;

  const size = 390;
  const cx = size / 2;
  const cy = size / 2;
  const maxRadius = 112;
  const levels = [25, 50, 75, 100];

  const pointAt = (index: number, pct: number) => {
    const angle = (Math.PI * 2 * index) / axes.length - Math.PI / 2;
    const r = (Math.max(0, Math.min(100, pct)) / 100) * maxRadius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const dataPolygon = axes
    .map((a, i) => {
      const pt = pointAt(i, a.value ?? 4);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const prevPolygon = showComparison
    ? axes
        .map((a, i) => {
          const pt = pointAt(i, a.previousValue ?? 4);
          return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
        })
        .join(' ')
    : null;

  const dotColorFor = (a: SkillAxis) => {
    if (a.value === null) return '#A1A1AA';
    if (a.category === 'Demonstrated' || a.value >= 65) return 'var(--ly-forest)';
    if (a.category === 'Partially Demonstrated' || a.value >= 25) return 'var(--ly-grey)';
    return '#A1A1AA';
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="h-auto w-full max-w-[390px] select-none"
        role="img"
        aria-label="Interactive career skill-gap analysis radar chart"
      >
        <defs>
          <linearGradient id="radarFillGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--ly-forest)" stopOpacity="0.24" />
            <stop offset="100%" stopColor="var(--ly-grey)" stopOpacity="0.12" />
          </linearGradient>
        </defs>

        {levels.map((lvl) => {
          const ringPts = axes
            .map((_, i) => {
              const pt = pointAt(i, lvl);
              return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
            })
            .join(' ');
          return (
            <g key={lvl}>
              <polygon
                points={ringPts}
                fill="none"
                stroke="var(--ly-border)"
                strokeWidth="1"
              />
              <text
                x={cx + 4}
                y={cy - (lvl / 100) * maxRadius}
                fill="var(--ly-grey)"
                className="text-[8px]"
              >
                {lvl}%
              </text>
            </g>
          );
        })}

        {axes.map((_, i) => {
          const outer = pointAt(i, 100);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              stroke="var(--ly-border)"
              strokeWidth="1"
            />
          );
        })}

        {prevPolygon && (
          <polygon
            points={prevPolygon}
            fill="none"
            stroke="#71717A"
            strokeWidth="1.8"
            strokeDasharray="4 3"
          />
        )}

        <polygon
          points={dataPolygon}
          fill="url(#radarFillGrad)"
          stroke="var(--ly-indigo)"
          strokeWidth="2.5"
        />

        {axes.map((a, i) => {
          const pt = pointAt(i, a.value ?? 4);
          const lbl = pointAt(i, 134);
          const isSelected = selectedLabel === a.label;
          const color = dotColorFor(a);

          return (
            <g
              key={a.label}
              onClick={() => onSelect?.(a.label)}
              className={onSelect ? 'cursor-pointer' : undefined}
            >
              {isSelected && (
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="9"
                  fill="none"
                  stroke="var(--ly-forest)"
                  strokeWidth="2"
                />
              )}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={a.value === null ? '4' : '5'}
                fill={a.value === null ? 'var(--ly-surface)' : color}
                stroke={color}
                strokeWidth="2"
                strokeDasharray={a.value === null ? '2 2' : undefined}
              />
              <text
                x={lbl.x}
                y={lbl.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={isSelected ? 'var(--ly-forest)' : 'var(--ly-text)'}
                className="text-[9.5px] font-semibold"
              >
                <tspan x={lbl.x} dy="-5">
                  {a.label.length > 16 ? `${a.label.slice(0, 15)}…` : a.label}
                </tspan>
                <tspan x={lbl.x} dy="11" fill={color} className="text-[9px] font-bold">
                  {a.value !== null ? `${a.value}%` : 'No proof'}
                </tspan>
              </text>
            </g>
          );
        })}
      </svg>

      <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-grey">
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-forest" /> Demonstrated
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-grey" /> Partial
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-2.5 w-2.5 rounded-full border border-dashed border-[#A1A1AA]" /> Needs Evidence
        </span>
        {showComparison && (
          <span className="inline-flex items-center gap-1">
            <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-[#71717A]" /> Previous
          </span>
        )}
      </div>
    </div>
  );
}
