import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, AlertCircle, Info, CheckCircle2, RefreshCw } from 'lucide-react';
import { formatDate, formatTimeAgo } from '../utils/formatters';

export default function IncidentsList({ incidents = [], onAcknowledge, onResolve }) {
  if (incidents.length === 0) {
    return (
      <div className="bg-surface border border-line rounded-lg p-10 text-center shadow-surface">
        <CheckCircle2 className="w-7 h-7 text-signal mx-auto mb-2.5" />
        <h4 className="text-sm font-semibold text-fg">No Incidents Detected</h4>
        <p className="text-xs text-fg-secondary mt-1 max-w-md mx-auto">
          All monitored infrastructure components are healthy. Ongoing threshold breaches will be deduplicated and tracked here.
        </p>
      </div>
    );
  }

  const getSeverityIcon = (sev) => {
    switch (sev) {
      case 'critical':
        return <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />;
      default:
        return <Info className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />;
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
      {incidents.map((incident) => {
        const isResolved = incident.status === 'resolved';
        const isAck = incident.status === 'acknowledged';

        return (
          <div
            key={incident._id}
            className={`p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors ${
              !isResolved && incident.severity === 'critical'
                ? 'bg-rose-500/[0.04] hover:bg-rose-500/[0.07]'
                : 'hover:bg-subtle/50'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="mt-1">{getSeverityIcon(incident.severity)}</div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-[10px] font-mono font-semibold uppercase px-1.5 py-0.5 rounded border ${getSeverityPill(incident.severity)}`}
                  >
                    {incident.severity}
                  </span>

                  <Link
                    to={`/servers/${incident.serverId?._id || incident.serverId}`}
                    className="text-xs font-semibold text-fg hover:text-signal font-mono"
                  >
                    {incident.serverName}
                  </Link>

                  <span className="text-xs text-fg-muted">·</span>

                  <span className="text-[10px] font-mono tabular-nums px-1.5 py-0.5 rounded bg-subtle text-fg-secondary border border-line inline-flex items-center gap-1">
                    <RefreshCw className="w-2.5 h-2.5 text-fg-muted" />
                    <span>{incident.occurrenceCount || 1} observation(s)</span>
                  </span>

                  {incident.inMaintenance && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-subtle text-fg-secondary border border-line">
                      Maintenance
                    </span>
                  )}
                </div>

                <h4 className="text-sm font-semibold text-fg mt-1.5">{incident.title}</h4>
                <p className="text-xs text-fg-secondary mt-0.5">{incident.message}</p>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-[11px] text-fg-muted font-mono tabular-nums">
                  <span>First: {formatDate(incident.firstSeen)}</span>
                  <span>·</span>
                  <span>Last: {formatTimeAgo(incident.lastSeen)}</span>
                  <span>·</span>
                  <span className="truncate max-w-[240px]">Key: {incident.fingerprint}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-end lg:self-center">
              {isResolved ? (
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-1 rounded-md">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Resolved {incident.resolvedAt ? formatTimeAgo(incident.resolvedAt) : ''}
                </span>
              ) : (
                <>
                  {!isAck && (
                    <button
                      type="button"
                      onClick={() => onAcknowledge && onAcknowledge(incident._id)}
                      className="px-3 py-1.5 rounded-md bg-surface hover:bg-subtle text-fg border border-line text-xs font-medium transition-colors"
                    >
                      Acknowledge
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onResolve && onResolve(incident._id)}
                    className="px-3 py-1.5 rounded-md bg-emerald-500/10 hover:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25 text-xs font-medium transition-colors"
                  >
                    Resolve
                  </button>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
