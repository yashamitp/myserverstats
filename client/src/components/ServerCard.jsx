import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import {
  Cpu,
  Database,
  HardDrive,
  Clock,
  ArrowRight,
  RefreshCw,
  Edit2,
  Trash2
} from 'lucide-react';
import { formatDuration, formatTimeAgo } from '../utils/formatters';

export default function ServerCard({ server, onRefresh, onEdit, onDelete, isRefreshing = false }) {
  const metrics = server.lastMetrics;
  const cpuPercent = metrics?.cpu?.usagePercent ?? null;
  const memPercent = metrics?.memory?.usagePercent ?? null;
  const uptimeSeconds = metrics?.uptime?.seconds ?? null;

  let maxDisk = null;
  if (metrics?.disk && Array.isArray(metrics.disk) && metrics.disk.length > 0) {
    maxDisk = metrics.disk.reduce(
      (max, d) => (d.usagePercent > max.usagePercent ? d : max),
      metrics.disk[0]
    );
  }

  const isStale = server.lastContact
    ? Date.now() - new Date(server.lastContact).getTime() > (server.monitoringInterval || 10) * 2000
    : true;

  const getBarColor = (val, defaultColor) => {
    if ((val || 0) > 85) return 'bg-rose-500';
    if ((val || 0) > 70) return 'bg-amber-500';
    return defaultColor;
  };

  return (
    <div className="bg-surface border border-line hover:border-line-strong rounded-lg p-5 shadow-surface transition-colors flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-semibold text-fg truncate hover:text-signal transition-colors">
                <Link to={`/servers/${server._id}`}>{server.name}</Link>
              </h3>
              <StatusBadge status={server.status} />
            </div>
            <div className="flex items-center gap-1.5 mt-1 text-xs text-fg-muted font-mono truncate">
              <span className="truncate">{server.hostname}:{server.port || 22}</span>
              <span>·</span>
              <span className="capitalize shrink-0">
                {server.os?.distroName || server.os?.distro || 'Linux'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => onRefresh && onRefresh(server._id)}
              disabled={isRefreshing}
              title="Refresh Metrics"
              aria-label="Refresh metrics"
              className="p-1.5 rounded-md text-fg-muted hover:text-fg hover:bg-subtle transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-signal' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => onEdit && onEdit(server)}
              title="Edit Server"
              aria-label="Edit server"
              className="p-1.5 rounded-md text-fg-muted hover:text-fg hover:bg-subtle transition-colors"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onDelete && onDelete(server)}
              title="Delete Server"
              aria-label="Delete server"
              className="p-1.5 rounded-md text-fg-muted hover:text-rose-600 dark:hover:text-rose-400 hover:bg-subtle transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Live Telemetry Gauges */}
        <div className="grid grid-cols-3 gap-2.5 mt-4 pt-4 border-t border-line">
          <div className="bg-subtle/60 rounded-md p-2.5 border border-line">
            <div className="flex items-center justify-between text-[11px] text-fg-secondary">
              <span className="flex items-center gap-1">
                <Cpu className="w-3 h-3 text-fg-muted" />
                CPU
              </span>
              <span className="font-mono tabular-nums font-semibold text-fg">
                {cpuPercent !== null ? `${cpuPercent}%` : '--'}
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-1 mt-2 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${getBarColor(cpuPercent, 'bg-zinc-900 dark:bg-zinc-100')}`}
                style={{ width: `${Math.min(100, Math.max(0, cpuPercent || 0))}%` }}
              />
            </div>
          </div>

          <div className="bg-subtle/60 rounded-md p-2.5 border border-line">
            <div className="flex items-center justify-between text-[11px] text-fg-secondary">
              <span className="flex items-center gap-1">
                <Database className="w-3 h-3 text-fg-muted" />
                RAM
              </span>
              <span className="font-mono tabular-nums font-semibold text-fg">
                {memPercent !== null ? `${memPercent}%` : '--'}
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-1 mt-2 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${getBarColor(memPercent, 'bg-sky-600 dark:bg-sky-400')}`}
                style={{ width: `${Math.min(100, Math.max(0, memPercent || 0))}%` }}
              />
            </div>
          </div>

          <div className="bg-subtle/60 rounded-md p-2.5 border border-line">
            <div className="flex items-center justify-between text-[11px] text-fg-secondary">
              <span className="flex items-center gap-1">
                <HardDrive className="w-3 h-3 text-fg-muted" />
                Disk
              </span>
              <span className="font-mono tabular-nums font-semibold text-fg">
                {maxDisk ? `${maxDisk.usagePercent}%` : '--'}
              </span>
            </div>
            <div className="w-full bg-muted rounded-full h-1 mt-2 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${getBarColor(maxDisk?.usagePercent, 'bg-emerald-600 dark:bg-emerald-500')}`}
                style={{ width: `${Math.min(100, Math.max(0, maxDisk?.usagePercent || 0))}%` }}
              />
            </div>
          </div>
        </div>

        {/* Uptime & Last Contact */}
        <div className="mt-3.5 flex items-center justify-between text-[11px] text-fg-muted">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3 h-3" />
            <span>Uptime:</span>
            <span className="font-mono tabular-nums text-fg-secondary">
              {uptimeSeconds ? formatDuration(uptimeSeconds) : 'Unknown'}
            </span>
          </div>

          <div className="flex items-center gap-1 font-mono tabular-nums">
            <span className={isStale ? 'text-amber-600 dark:text-amber-400' : 'text-fg-secondary'}>
              {formatTimeAgo(server.lastContact)}
            </span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3 border-t border-line flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 flex-wrap min-w-0">
          {server.tags?.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-subtle text-fg-secondary border border-line"
            >
              {tag}
            </span>
          ))}
        </div>

        <Link
          to={`/servers/${server._id}`}
          className="inline-flex items-center gap-1 text-xs font-medium text-fg hover:text-signal transition-colors shrink-0"
        >
          <span>Inspect</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
