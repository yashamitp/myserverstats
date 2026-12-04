import React, { useState } from 'react';
import { Search, ArrowUpDown } from 'lucide-react';

export default function ProcessTable({ processes = [], isLoading = false }) {
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState('cpuPercent');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const handleSort = (field) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const filtered = processes.filter((p) => {
    const cmd = (p.command || p.name || '').toLowerCase();
    const usr = (p.user || '').toLowerCase();
    const pidStr = (p.pid || '').toString();
    const q = search.toLowerCase();
    return cmd.includes(q) || usr.includes(q) || pidStr.includes(q);
  });

  const sorted = [...filtered].sort((a, b) => {
    const aVal = a[sortField];
    const bVal = b[sortField];
    if (typeof aVal === 'string') {
      return sortAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
    }
    return sortAsc ? (aVal || 0) - (bVal || 0) : (bVal || 0) - (aVal || 0);
  });

  const totalPages = Math.ceil(sorted.length / pageSize) || 1;
  const paginated = sorted.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="bg-surface border border-line rounded-lg overflow-hidden shadow-surface">
      {/* Header Controls */}
      <div className="p-4 border-b border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-fg">Top Processes</h3>
          <span className="text-[11px] font-mono tabular-nums text-fg-secondary bg-subtle px-2 py-0.5 rounded-md border border-line">
            {filtered.length} total
          </span>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-fg-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search PID, command, user..."
            className="pl-8 pr-3 py-1.5 bg-canvas border border-line-strong rounded-md text-xs text-fg placeholder-fg-muted focus:outline-none focus:border-signal w-full sm:w-64"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-subtle text-fg-muted font-mono uppercase text-[10px] border-b border-line">
            <tr>
              <th
                className="py-2.5 px-4 cursor-pointer hover:text-fg font-semibold"
                onClick={() => handleSort('pid')}
              >
                <div className="flex items-center gap-1">
                  PID <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th
                className="py-2.5 px-4 cursor-pointer hover:text-fg font-semibold"
                onClick={() => handleSort('user')}
              >
                <div className="flex items-center gap-1">
                  User <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th
                className="py-2.5 px-4 cursor-pointer hover:text-fg text-right font-semibold"
                onClick={() => handleSort('cpuPercent')}
              >
                <div className="flex items-center justify-end gap-1">
                  CPU % <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th
                className="py-2.5 px-4 cursor-pointer hover:text-fg text-right font-semibold"
                onClick={() => handleSort('memPercent')}
              >
                <div className="flex items-center justify-end gap-1">
                  Mem % <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
              <th
                className="py-2.5 px-4 cursor-pointer hover:text-fg font-semibold"
                onClick={() => handleSort('command')}
              >
                <div className="flex items-center gap-1">
                  Command <ArrowUpDown className="w-3 h-3" />
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line font-mono tabular-nums">
            {isLoading ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-fg-muted">
                  Inspecting remote process table...
                </td>
              </tr>
            ) : paginated.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-fg-muted">
                  No matching processes found.
                </td>
              </tr>
            ) : (
              paginated.map((p) => (
                <tr key={`${p.pid}-${p.command || p.name}`} className="hover:bg-subtle/60 transition-colors">
                  <td className="py-2.5 px-4 text-fg-secondary font-semibold">{p.pid}</td>
                  <td className="py-2.5 px-4 text-fg-secondary">{p.user}</td>
                  <td className="py-2.5 px-4 text-right">
                    <span
                      className={`font-semibold ${
                        (p.cpuPercent || 0) > 50
                          ? 'text-rose-600 dark:text-rose-400'
                          : (p.cpuPercent || 0) > 20
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-fg'
                      }`}
                    >
                      {(p.cpuPercent || 0).toFixed(1)}%
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right text-sky-600 dark:text-sky-400 font-semibold">
                    {(p.memPercent || 0).toFixed(1)}%
                  </td>
                  <td className="py-2.5 px-4 text-fg font-mono truncate max-w-md">
                    {p.command || p.name}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="p-3 border-t border-line flex items-center justify-between text-xs text-fg-secondary font-mono tabular-nums">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="px-2.5 py-1 rounded-md bg-surface border border-line disabled:opacity-40 hover:bg-subtle text-fg transition-colors"
            >
              Prev
            </button>
            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
              className="px-2.5 py-1 rounded-md bg-surface border border-line disabled:opacity-40 hover:bg-subtle text-fg transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
