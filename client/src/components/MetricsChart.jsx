import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { useTheme } from '../contexts/ThemeContext';

export default function MetricsChart({
  title,
  data = [],
  dataKey = 'value',
  color = '#10B981',
  unit = '%',
  selectedRange = '1h',
  onRangeChange,
  domain = [0, 100]
}) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';

  const formattedData = data.map((d) => ({
    ...d,
    time: d.timestamp
      ? new Date(d.timestamp).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      : '',
  }));

  const ranges = ['15m', '1h', '6h', '24h'];
  const gradId = `grad-${title.replace(/[^a-zA-Z0-9]/g, '-')}`;

  const gridStroke = isDark ? '#27272A' : '#E4E4E7';
  const axisStroke = isDark ? '#71717A' : '#71717A';
  const tooltipBg = isDark ? '#111113' : '#FFFFFF';
  const tooltipBorder = isDark ? '#27272A' : '#E4E4E7';
  const tooltipColor = isDark ? '#FAFAFA' : '#09090B';

  return (
    <div className="bg-surface border border-line rounded-lg p-4 sm:p-5 shadow-surface">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-sm font-semibold text-fg tracking-tight">{title}</h3>
          <p className="text-xs text-fg-muted mt-0.5">Telemetry series</p>
        </div>

        {onRangeChange && (
          <div className="inline-flex items-center gap-0.5 bg-subtle border border-line p-0.5 rounded-md text-xs w-fit">
            {ranges.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onRangeChange(r)}
                className={`px-2.5 py-1 rounded text-[11px] font-mono font-medium transition-colors ${
                  selectedRange === r
                    ? 'bg-surface text-fg border border-line shadow-surface'
                    : 'text-fg-secondary hover:text-fg border border-transparent'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="h-56 w-full">
        {formattedData.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-fg-muted border border-dashed border-line rounded-md">
            Awaiting telemetry data points...
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={formattedData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={isDark ? 0.25 : 0.18} />
                  <stop offset="95%" stopColor={color} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
              <XAxis
                dataKey="time"
                stroke={axisStroke}
                fontSize={10}
                tickLine={false}
                axisLine={false}
                minTickGap={28}
              />
              <YAxis
                stroke={axisStroke}
                fontSize={10}
                tickLine={false}
                axisLine={false}
                domain={domain}
                unit={unit}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: tooltipBg,
                  borderColor: tooltipBorder,
                  borderRadius: '0.375rem',
                  fontSize: '0.75rem',
                  color: tooltipColor,
                  boxShadow: '0 4px 12px -2px rgba(0, 0, 0, 0.12)',
                }}
                formatter={(val) => [`${val}${unit}`, title]}
                labelFormatter={(lbl) => `Time: ${lbl}`}
              />
              <Area
                type="monotone"
                dataKey={dataKey}
                stroke={color}
                strokeWidth={1.75}
                fillOpacity={1}
                fill={`url(#${gradId})`}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
