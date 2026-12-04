import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { formatDate } from '../utils/formatters';

export default function AuditPage() {
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api.getAuditLogs().then((res) => {
      setEvents(res.data || []);
    }).catch((err) => {
      console.error(err);
    }).finally(() => {
      setIsLoading(false);
    });
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-fg tracking-tight">Security Audit Log</h2>
        <p className="text-xs sm:text-sm text-fg-secondary mt-1">
          Immutable trail of server provisioning, credential changes, connectivity checks, and AI tool executions.
        </p>
      </div>

      <div className="bg-surface border border-line rounded-lg overflow-hidden shadow-surface">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-subtle text-fg-muted text-[10px] uppercase border-b border-line">
              <tr>
                <th className="py-2.5 px-4 font-semibold">Timestamp</th>
                <th className="py-2.5 px-4 font-semibold">Action</th>
                <th className="py-2.5 px-4 font-semibold">Resource</th>
                <th className="py-2.5 px-4 font-semibold">Actor</th>
                <th className="py-2.5 px-4 font-semibold">Metadata</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line tabular-nums">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-fg-muted">
                    Loading audit events...
                  </td>
                </tr>
              ) : events.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-fg-muted">
                    No security events recorded yet.
                  </td>
                </tr>
              ) : (
                events.map((evt) => (
                  <tr key={evt._id} className="hover:bg-subtle/60 transition-colors">
                    <td className="py-2.5 px-4 text-fg-secondary whitespace-nowrap">
                      {formatDate(evt.timestamp)}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-fg">{evt.action}</td>
                    <td className="py-2.5 px-4">
                      <span className="px-1.5 py-0.5 rounded bg-subtle border border-line text-fg-secondary text-[10px]">
                        {evt.resourceType}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-fg-secondary truncate max-w-xs">{evt.actorId}</td>
                    <td className="py-2.5 px-4 text-fg-muted text-[11px] truncate max-w-xs">
                      {JSON.stringify(evt.metadata || {})}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
