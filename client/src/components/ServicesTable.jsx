import React, { useState } from 'react';
import { Search, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

export default function ServicesTable({ services = [], isLoading = false }) {
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState('all');

  const filtered = services.filter((s) => {
    const nameStr = (s.name || s.unit || s.displayName || '').toLowerCase();
    const descStr = (s.description || s.displayName || '').toLowerCase();
    const q = search.toLowerCase();
    const matchesSearch = nameStr.includes(q) || descStr.includes(q);

    if (!matchesSearch) return false;

    if (stateFilter === 'running') return s.sub === 'running' || s.status === 'running' || s.active === 'active';
    if (stateFilter === 'failed') return s.active === 'failed' || s.sub === 'failed' || s.status === 'failed';
    return true;
  });

  const failedCount = services.filter((s) => s.active === 'failed' || s.status === 'failed').length;

  return (
    <div className="bg-surface border border-line rounded-lg overflow-hidden shadow-surface">
      {/* Header Controls */}
      <div className="p-4 border-b border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <h3 className="text-sm font-semibold text-fg">System Services</h3>
          <div className="inline-flex items-center gap-0.5 bg-subtle border border-line p-0.5 rounded-md text-xs">
            {[
              { id: 'all', label: `All (${services.length})` },
              { id: 'running', label: 'Running' },
              { id: 'failed', label: `Failed (${failedCount})` },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setStateFilter(item.id)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                  stateFilter === item.id
                    ? 'bg-surface text-fg border border-line shadow-surface'
                    : 'text-fg-secondary hover:text-fg border border-transparent'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-fg-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter services..."
            className="pl-8 pr-3 py-1.5 bg-canvas border border-line-strong rounded-md text-xs text-fg placeholder-fg-muted focus:outline-none focus:border-signal w-full sm:w-64"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto max-h-96">
        <table className="w-full text-left text-xs">
          <thead className="bg-subtle text-fg-muted font-mono uppercase text-[10px] border-b border-line sticky top-0">
            <tr>
              <th className="py-2.5 px-4 font-semibold">Service / Unit</th>
              <th className="py-2.5 px-4 font-semibold">State</th>
              <th className="py-2.5 px-4 font-semibold">Sub-State</th>
              <th className="py-2.5 px-4 font-semibold">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line font-mono">
            {isLoading ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-fg-muted">
                  Inspecting active system services...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-fg-muted">
                  No matching system services found.
                </td>
              </tr>
            ) : (
              filtered.map((s) => {
                const isFailed = s.active === 'failed' || s.sub === 'failed' || s.status === 'failed';
                const isRunning = s.sub === 'running' || s.status === 'running' || s.active === 'active';

                return (
                  <tr key={s.name || s.unit} className="hover:bg-subtle/60 transition-colors">
                    <td className="py-2.5 px-4 font-semibold text-fg">{s.name || s.unit}</td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium border ${
                          isFailed
                            ? 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/25'
                            : isRunning
                            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/25'
                            : 'bg-subtle text-fg-secondary border-line'
                        }`}
                      >
                        {isFailed ? (
                          <XCircle className="w-3 h-3" />
                        ) : isRunning ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <AlertCircle className="w-3 h-3" />
                        )}
                        {s.active || s.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-fg-secondary">{s.sub || s.startType || '—'}</td>
                    <td className="py-2.5 px-4 text-fg-secondary font-sans truncate max-w-sm">
                      {s.description || s.displayName || '—'}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
