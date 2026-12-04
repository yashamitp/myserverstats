import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  Sparkles,
  Server,
  Send,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Terminal,
  Activity,
  Cpu,
  Layers,
  ArrowRight
} from 'lucide-react';
import { formatDate } from '../utils/formatters';

export default function AIAssistantPage() {
  const [servers, setServers] = useState([]);
  const [selectedServerId, setSelectedServerId] = useState('');
  const [prompt, setPrompt] = useState('');
  const [investigations, setInvestigations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    api.getServers().then((res) => {
      const list = res.data || [];
      setServers(list);
      if (list.length > 0) {
        setSelectedServerId(list[0]._id);
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedServerId) {
      api.aiInsights(selectedServerId).then((res) => {
        setInvestigations(res.data?.insights || []);
      }).catch(() => {});
    }
  }, [selectedServerId]);

  const handleInvestigate = async (overridePrompt) => {
    const q = overridePrompt || prompt;
    if (!q.trim() || !selectedServerId) return;

    setIsLoading(true);
    setErrorMsg('');

    try {
      const res = await api.aiChat(selectedServerId, q);
      setInvestigations((prev) => [res.data, ...prev]);
      setPrompt('');
    } catch (err) {
      setErrorMsg(err.message || 'Investigation failed');
    } finally {
      setIsLoading(false);
    }
  };

  const selectedServer = servers.find((s) => s._id === selectedServerId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-lg font-semibold text-fg tracking-tight">AI Infrastructure Diagnostics</h2>
        <p className="text-xs sm:text-sm text-fg-secondary mt-1 max-w-2xl leading-relaxed">
          Inspects read-only server metrics, process tables, services, and system logs to identify root causes of CPU spikes, memory pressure, or service failures.
        </p>
      </div>

      {/* Query Composer Box */}
      <div className="bg-surface border border-line rounded-lg p-5 shadow-surface space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-line pb-4">
          <div className="flex items-center gap-2">
            <Server className="w-4 h-4 text-fg-secondary" />
            <span className="text-xs font-semibold text-fg">Target Server</span>
          </div>

          <select
            value={selectedServerId}
            onChange={(e) => setSelectedServerId(e.target.value)}
            className="h-9 px-3 bg-canvas border border-line-strong rounded-md text-xs text-fg font-mono focus:outline-none focus:border-signal"
          >
            {servers.length === 0 ? (
              <option value="">No servers registered</option>
            ) : (
              servers.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name} ({s.hostname}) - {s.status}
                </option>
              ))
            )}
          </select>
        </div>

        {/* Quick Diagnostic Suggestions */}
        <div className="space-y-2">
          <span className="text-[11px] font-medium text-fg-muted block">Suggested prompts</span>
          <div className="flex flex-wrap gap-1.5">
            {[
              'Why is this server running slowly?',
              'Inspect memory usage and identify potential leaks',
              'Check for any crashed or degraded system services',
              'Inspect top CPU consuming processes and correlate with load average',
              'Search recent system logs for authentication or kernel warnings'
            ].map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleInvestigate(q)}
                disabled={isLoading || !selectedServerId}
                className="px-2.5 py-1.5 rounded-md bg-subtle hover:bg-muted disabled:opacity-50 text-fg-secondary hover:text-fg border border-line text-xs transition-colors text-left"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Prompt Input Area */}
        <div className="pt-1">
          <div className="relative">
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe what you want to investigate on this server..."
              className="w-full p-3.5 pb-14 sm:pb-3.5 sm:pr-36 bg-canvas border border-line-strong rounded-md text-xs sm:text-sm text-fg placeholder-fg-muted focus:outline-none focus:border-signal leading-relaxed"
            />
            <button
              type="button"
              disabled={isLoading || !prompt.trim() || !selectedServerId}
              onClick={() => handleInvestigate()}
              className="absolute right-2.5 bottom-2.5 h-8 px-3.5 rounded-md bg-primary text-primary-fg hover:opacity-90 disabled:opacity-40 text-xs font-medium shadow-surface transition-opacity flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isLoading ? 'Investigating...' : 'Run Diagnostic'}</span>
            </button>
          </div>
        </div>

        {/* Error notification */}
        {errorMsg && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/25 rounded-md text-xs text-rose-700 dark:text-rose-300 space-y-1.5">
            <div className="flex items-center gap-2 font-semibold">
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>AI Service Notification</span>
            </div>
            <p className="leading-relaxed">{errorMsg}</p>
            {errorMsg.toLowerCase().includes('not configured') && (
              <div className="pt-2 border-t border-rose-500/20 text-[11px] text-fg-secondary font-mono">
                Setup: Add <code className="text-fg">AI_API_KEY=your_key</code> and <code className="text-fg">AI_PROVIDER=openai</code> (or Gemini) to your backend <code className="text-fg">.env</code> file.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Investigation Reports Feed */}
      <div className="space-y-4">
        <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-fg-secondary">
          Telemetry Diagnostic Reports ({investigations.length})
        </h3>

        {investigations.length === 0 ? (
          <div className="p-10 bg-surface border border-line rounded-2xl text-center text-xs text-fg-muted">
            No past investigation records found for this server.
          </div>
        ) : (
          investigations.map((inv) => (
            <div key={inv._id} className="bg-surface border border-line rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-line pb-3">
                <span className="text-sm font-bold text-fg">"{inv.query}"</span>
                <div className="flex items-center gap-2 text-xs font-mono text-fg-secondary">
                  <span>{formatDate(inv.createdAt)}</span>
                  {inv.modelUsed && <span className="text-brand-400">[{inv.modelUsed}]</span>}
                </div>
              </div>

              {/* Tools Called */}
              {inv.toolCalls && inv.toolCalls.length > 0 && (
                <div className="p-4 bg-canvas rounded-xl border border-line text-xs font-mono space-y-2">
                  <span className="text-[10px] uppercase font-bold text-fg-secondary block tracking-wider">
                    Backend Inspection Tools Executed:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {inv.toolCalls.map((tc, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-fg-secondary bg-surface p-2 rounded-lg border border-line/40">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="font-semibold text-brand-300">{tc.tool}</span>
                        <span className="text-fg-muted truncate text-[11px]">
                          {Object.keys(tc.params || {}).length > 0 ? JSON.stringify(tc.params) : '(server scope)'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Diagnosis Output */}
              <div className="text-xs text-fg leading-relaxed whitespace-pre-wrap font-sans bg-canvas/40 p-5 rounded-xl border border-line/40">
                {inv.summary}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
