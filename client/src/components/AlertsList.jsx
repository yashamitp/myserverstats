import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, AlertCircle, Info, CheckCircle2 } from 'lucide-react';
import { formatDate } from '../utils/formatters';

export default function AlertsList({ alerts = [], onAcknowledge }) {
  if (alerts.length === 0) {
    return (
      <div className="bg-surface border border-line rounded-lg p-10 text-center shadow-surface">
        <CheckCircle2 className="w-7 h-7 text-signal mx-auto mb-2.5" />
        <h4 className="text-sm font-semibold text-fg">No Active Alerts</h4>
        <p className="text-xs text-fg-secondary mt-1">
          All monitored servers are operating within configured thresholds.
        </p>
      </div>
    );
  }

  const getSeverityIcon = (sev) => {
    switch (sev) {
      case 'critical':
        return <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      default:
        return <Info className="w-4 h-4 text-sky-600 dark:text-sky-400" />;
    }
  };

  const getSeverityPill = (sev) => {
    switch (sev) {
      case 'critical':
        return 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/25';
      case 'warning':
        return 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/25';
      default:
        return 'bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/25';
    }
  };

  return (
    <div className="bg-surface border border-line rounded-lg overflow-hidden divide-y divide-line shadow-surface">
      {alerts.map((alert) => {
        const isResolved = alert.status === 'resolved';
        const isAck = alert.status === 'acknowledged';

        return (
          <div
            key={alert._id}
            className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-subtle/50 transition-colors"
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5">{getSeverityIcon(alert.severity)}</div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-[10px] font-mono font-semibold uppercase px-1.5 py-0.5 rounded border ${getSeverityPill(alert.severity)}`}
                  >
                    {alert.severity}
                  </span>
                  <Link
                    to={`/servers/${alert.serverId}`}
                    className="text-xs font-semibold text-fg hover:text-signal font-mono"
                  >
                    {alert.serverName}
                  </Link>
                  <span className="text-xs text-fg-muted">·</span>
                  <span className="text-xs text-fg-muted tabular-nums">{formatDate(alert.createdAt)}</span>
                </div>
                <p className="text-xs sm:text-sm text-fg mt-1">{alert.message}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              {isResolved ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded-md">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Resolved {alert.resolvedAt ? formatDate(alert.resolvedAt) : ''}
                </span>
              ) : isAck ? (
                <span className="text-[11px] font-mono text-fg-secondary bg-subtle border border-line px-2.5 py-1 rounded-md">
                  Acknowledged
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onAcknowledge && onAcknowledge(alert._id)}
                  className="px-3 py-1.5 rounded-md bg-surface hover:bg-subtle text-fg border border-line text-xs font-medium transition-colors"
                >
                  Acknowledge
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
