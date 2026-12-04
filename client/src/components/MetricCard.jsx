import React from 'react';

export default function MetricCard({
  title,
  value,
  unit = '',
  subtitle = '',
  percent = null,
  icon: Icon,
  color = 'neutral'
}) {
  const colorMap = {
    neutral: {
      text: 'text-fg-secondary',
      bar: 'bg-fg',
    },
    indigo: {
      text: 'text-fg-secondary',
      bar: 'bg-zinc-900 dark:bg-zinc-100',
    },
    cyan: {
      text: 'text-sky-600 dark:text-sky-400',
      bar: 'bg-sky-600 dark:bg-sky-400',
    },
    emerald: {
      text: 'text-emerald-600 dark:text-emerald-400',
      bar: 'bg-emerald-600 dark:bg-emerald-500',
    },
    amber: {
      text: 'text-amber-600 dark:text-amber-400',
      bar: 'bg-amber-600 dark:bg-amber-500',
    },
    rose: {
      text: 'text-rose-600 dark:text-rose-400',
      bar: 'bg-rose-600 dark:bg-rose-500',
    },
  };

  const scheme = colorMap[color] || colorMap.neutral;

  return (
    <div className="bg-surface border border-line rounded-lg p-4 shadow-surface hover:border-line-strong transition-colors">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-fg-secondary truncate">{title}</span>
        {Icon && <Icon className={`w-3.5 h-3.5 shrink-0 ${scheme.text}`} />}
      </div>

      <div className="mt-2.5 flex items-baseline gap-1">
        <span className="text-xl sm:text-2xl font-semibold tracking-tight text-fg font-mono tabular-nums">
          {value}
        </span>
        {unit && (
          <span className="text-xs font-medium text-fg-muted font-mono">{unit}</span>
        )}
      </div>

      {percent !== null && !Number.isNaN(percent) && (
        <div className="mt-3">
          <div className="w-full bg-subtle rounded-full h-1 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${scheme.bar}`}
              style={{ width: `${Math.min(100, Math.max(0, percent))}%` }}
            />
          </div>
        </div>
      )}

      {subtitle && (
        <p className="mt-2 text-[11px] text-fg-muted truncate">{subtitle}</p>
      )}
    </div>
  );
}
