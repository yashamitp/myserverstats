import React, { useState } from 'react';
import { Terminal, Copy, Check, RefreshCw } from 'lucide-react';

export default function LogsViewer({ logs = [], isLoading = false, onReload, options = {}, onOptionsChange }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const text = logs.map((l) => l.raw || `${l.timestamp} ${l.process || l.service || ''}: ${l.message}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-surface border border-line rounded-lg overflow-hidden shadow-surface flex flex-col h-[520px]">
      {/* Log Header Controls */}
      <div className="p-3.5 sm:p-4 border-b border-line flex flex-wrap items-center justify-between gap-3 bg-subtle/40">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-fg-secondary" />
          <h3 className="text-sm font-semibold text-fg">System Event Logs</h3>
          <span className="text-[11px] font-mono tabular-nums text-fg-secondary bg-subtle px-2 py-0.5 rounded-md border border-line">
            {logs.length} lines
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={options.severity || 'all'}
            onChange={(e) => onOptionsChange && onOptionsChange({ ...options, severity: e.target.value })}
            className="bg-surface border border-line-strong rounded-md text-xs text-fg px-2.5 py-1.5 focus:outline-none focus:border-signal font-mono"
          >
            <option value="all">Severity: All</option>
            <option value="err">Errors &amp; Critical</option>
            <option value="warning">Warnings</option>
            <option value="info">Info</option>
          </select>

          <select
            value={options.lines || 50}
            onChange={(e) => onOptionsChange && onOptionsChange({ ...options, lines: parseInt(e.target.value, 10) })}
            className="bg-surface border border-line-strong rounded-md text-xs text-fg px-2.5 py-1.5 focus:outline-none focus:border-signal font-mono"
          >
            <option value={30}>30 lines</option>
            <option value={50}>50 lines</option>
            <option value={100}>100 lines</option>
          </select>

          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-surface hover:bg-subtle text-fg border border-line text-xs font-medium transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-signal" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={onReload}
            disabled={isLoading}
            aria-label="Reload logs"
            className="p-1.5 rounded-md bg-surface hover:bg-subtle text-fg-secondary hover:text-fg border border-line transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-signal' : ''}`} />
          </button>
        </div>
      </div>

      {/* Terminal Output Area (intentionally dark terminal canvas for log legibility) */}
      <div className="flex-1 p-4 bg-[#09090B] overflow-y-auto font-mono text-[11px] leading-relaxed text-zinc-300 terminal-scroll">
        {isLoading ? (
          <div className="h-full flex items-center justify-center text-zinc-500">
            Fetching remote system logs...
          </div>
        ) : logs.length === 0 ? (
          <div className="h-full flex items-center justify-center text-zinc-500">
            No log entries match the selected filters.
          </div>
        ) : (
          logs.map((log, index) => {
            const msg = log.message || '';
            const isError = msg.toLowerCase().includes('error') || msg.toLowerCase().includes('fail');
            const isWarn = msg.toLowerCase().includes('warn');

            return (
              <div
                key={`${index}-${log.timestamp}`}
                className={`py-0.5 hover:bg-zinc-900 px-1.5 rounded flex gap-3 ${
                  isError ? 'text-rose-400 bg-rose-500/5' : isWarn ? 'text-amber-400 bg-amber-500/5' : ''
                }`}
              >
                <span className="text-zinc-500 shrink-0 select-none tabular-nums">{log.timestamp}</span>
                {(log.process || log.service) && (
                  <span className="text-emerald-400 shrink-0">[{log.process || log.service}]</span>
                )}
                <span className="break-all">{msg}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
