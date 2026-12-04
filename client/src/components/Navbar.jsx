import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { LogOut, User, Menu } from 'lucide-react';
import NotificationBell from './NotificationBell';
import { ThemeToggle } from './ui/ThemeToggle';

export default function Navbar({ title = 'Overview', onToggleMobileSidebar = () => {} }) {
  const { user, logout } = useAuth();
  const { isConnected } = useSocket();

  return (
    <header className="h-14 px-4 sm:px-6 bg-surface border-b border-line flex items-center justify-between z-10 shrink-0">
      {/* Title & Mobile Hamburger */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          aria-label="Open navigation menu"
          className="p-1.5 -ml-1 rounded-md text-fg-secondary hover:text-fg hover:bg-subtle md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/50"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-sm sm:text-[15px] font-semibold text-fg tracking-tight truncate max-w-[170px] sm:max-w-xs md:max-w-none">
          {title}
        </h1>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Live Telemetry Connection Indicator */}
        <div
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-subtle border border-line text-xs"
          title={isConnected ? 'Real-time WebSocket stream connected' : 'Reconnecting to telemetry stream'}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              isConnected ? 'bg-emerald-500' : 'bg-amber-500'
            }`}
          />
          <span className="font-mono text-[11px] text-fg-secondary hidden sm:inline">
            {isConnected ? 'Stream Live' : 'Reconnecting'}
          </span>
          <span className="font-mono text-[10px] text-fg-secondary sm:hidden">
            {isConnected ? 'Live' : '...'}
          </span>
        </div>

        {/* Light / Dark Mode Switch */}
        <ThemeToggle />

        {/* In-App Notification Center */}
        <NotificationBell />

        {/* User Account */}
        <div className="flex items-center gap-2 sm:gap-2.5 pl-2 sm:pl-3 border-l border-line">
          <div className="flex items-center gap-2 text-xs">
            <div className="w-7 h-7 rounded-md bg-subtle border border-line flex items-center justify-center text-fg font-mono text-[11px] font-semibold uppercase shrink-0">
              {user?.email ? user.email.slice(0, 2) : <User className="w-3.5 h-3.5" />}
            </div>
            <div className="hidden lg:block min-w-0">
              <span className="font-medium text-fg block leading-tight truncate max-w-[140px]">
                {user?.name || user?.email}
              </span>
              <span className="text-[10px] text-fg-muted font-mono capitalize">
                {user?.role || 'Operator'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            title="Sign Out"
            aria-label="Sign Out"
            className="p-1.5 rounded-md text-fg-muted hover:text-rose-600 dark:hover:text-rose-400 hover:bg-subtle transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/50"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
