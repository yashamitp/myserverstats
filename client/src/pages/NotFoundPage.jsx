import React from 'react';
import { Link } from 'react-router-dom';
import { Terminal, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-canvas text-fg flex flex-col items-center justify-center p-6 text-center">
      <div className="w-12 h-12 rounded-lg bg-surface border border-line flex items-center justify-center text-fg-secondary mb-5 shadow-surface">
        <Terminal className="w-5 h-5" />
      </div>
      <p className="text-xs font-mono uppercase tracking-wider text-fg-muted">Error 404</p>
      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-fg mt-1">
        Page not found
      </h1>
      <p className="text-sm text-fg-secondary mt-2 max-w-sm">
        The requested route does not exist or has been moved.
      </p>
      <Link
        to="/dashboard"
        className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary text-primary-fg hover:opacity-90 text-xs font-medium shadow-surface transition-opacity"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Return to Overview</span>
      </Link>
    </div>
  );
}
