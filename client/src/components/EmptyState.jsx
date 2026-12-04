import React from 'react';
import { Link } from 'react-router-dom';
import { Server, Plus } from 'lucide-react';

export default function EmptyState({
  title = 'No servers connected',
  description = 'Connect your first Linux (SSH) or Windows Server (RDP) host to begin real-time monitoring, remote console access, and AI diagnostics.',
  actionText = 'Connect First Server',
  actionTo = '/servers/new'
}) {
  return (
    <div className="bg-surface border border-line rounded-lg p-10 sm:p-12 text-center max-w-lg mx-auto shadow-surface">
      <div className="w-11 h-11 rounded-lg bg-subtle border border-line flex items-center justify-center text-fg-secondary mx-auto">
        <Server className="w-5 h-5" />
      </div>
      <h3 className="text-base font-semibold text-fg mt-4 tracking-tight">{title}</h3>
      <p className="text-xs sm:text-sm text-fg-secondary mt-2 leading-relaxed">{description}</p>
      {actionTo && (
        <div className="mt-6">
          <Link
            to={actionTo}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary text-primary-fg hover:opacity-90 text-xs font-medium shadow-surface transition-opacity"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{actionText}</span>
          </Link>
        </div>
      )}
    </div>
  );
}
