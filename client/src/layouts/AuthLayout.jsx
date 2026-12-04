import React from 'react';
import { Outlet, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Terminal, ShieldCheck, ArrowLeft } from 'lucide-react';
import { ThemeToggle } from '../components/ui/ThemeToggle';

export default function AuthLayout() {
  const { isAuthenticated, loading } = useAuth();

  if (!loading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-canvas text-fg flex flex-col">
      {/* Minimal top header */}
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-fg-secondary hover:text-fg transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to home</span>
        </Link>

        <ThemeToggle />
      </header>

      {/* Main centered auth area */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8 sm:px-6">
        <div className="w-full max-w-md text-center mb-7">
          <Link to="/" className="inline-flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-lg bg-primary text-primary-fg flex items-center justify-center shadow-surface">
              <Terminal className="w-4 h-4" />
            </div>
            <span className="text-xl font-bold tracking-tight text-fg">
              AgentOps
            </span>
          </Link>
          <p className="mt-2 text-xs sm:text-sm text-fg-secondary">
            Unified Linux &amp; Windows infrastructure operations
          </p>
        </div>

        <div className="w-full max-w-md flex justify-center">
          <Outlet />
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-fg-muted text-xs">
          <ShieldCheck className="w-3.5 h-3.5 text-signal shrink-0" />
          <span>Multi-tenant isolated · AES-256-GCM encrypted credentials</span>
        </div>
      </main>
    </div>
  );
}
