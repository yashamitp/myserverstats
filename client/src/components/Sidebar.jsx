import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Server,
  Bell,
  Sparkles,
  FileText,
  Settings,
  ShieldCheck,
  Plus,
  Terminal,
  X
} from 'lucide-react';
import { cn } from '../utils/cn';

export default function Sidebar({ serverCount = 0, alertCount = 0, isOpen = false, onClose = () => {} }) {
  const primaryNav = [
    { name: 'Overview', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Servers', path: '/servers', icon: Server, badge: serverCount > 0 ? serverCount : null },
    {
      name: 'Alerts & Incidents',
      path: '/alerts',
      icon: Bell,
      badge: alertCount > 0 ? alertCount : null,
      badgeAlert: true,
    },
    { name: 'AI Diagnostics', path: '/ai-assistant', icon: Sparkles },
  ];

  const systemNav = [
    { name: 'Audit Log', path: '/audit', icon: ShieldCheck },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  const renderNavLink = (item) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.path}
        to={item.path}
        onClick={onClose}
        className={({ isActive }) =>
          cn(
            'group flex items-center justify-between px-3 py-2 rounded-md text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/50',
            isActive
              ? 'bg-subtle text-fg border border-line shadow-surface'
              : 'text-fg-secondary hover:text-fg hover:bg-subtle/70 border border-transparent'
          )
        }
      >
        {({ isActive }) => (
          <>
            <div className="flex items-center gap-2.5 min-w-0">
              <Icon
                className={cn(
                  'w-4 h-4 shrink-0 transition-colors',
                  isActive ? 'text-fg' : 'text-fg-muted group-hover:text-fg-secondary'
                )}
              />
              <span className="truncate">{item.name}</span>
            </div>
            {item.badge !== null && item.badge !== undefined && (
              <span
                className={cn(
                  'text-[11px] font-mono tabular-nums font-semibold px-1.5 py-0.5 rounded-md leading-none',
                  item.badgeAlert
                    ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/25'
                    : 'bg-muted text-fg-secondary'
                )}
              >
                {item.badge}
              </span>
            )}
          </>
        )}
      </NavLink>
    );
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/50 backdrop-blur-[2px] z-40 md:hidden transition-opacity"
        />
      )}

      {/* Sidebar Drawer (Mobile slide-in, Desktop permanent static) */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-60 bg-surface border-r border-line flex flex-col shrink-0 min-h-screen transition-transform duration-200 ease-out md:static md:translate-x-0',
          isOpen ? 'translate-x-0 shadow-popover' : '-translate-x-full'
        )}
      >
        {/* Brand Header */}
        <div className="h-14 px-4 flex items-center justify-between border-b border-line">
          <Link to="/dashboard" onClick={onClose} className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-md bg-primary text-primary-fg flex items-center justify-center shrink-0">
              <Terminal className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0">
              <span className="text-sm font-semibold tracking-tight text-fg block leading-none">
                AgentOps
              </span>
              <span className="text-[10px] font-mono text-fg-muted block mt-0.5 leading-none">
                Ops Console
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="p-1.5 rounded-md text-fg-muted hover:text-fg hover:bg-subtle md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Primary Action */}
        <div className="p-3">
          <NavLink
            to="/servers/new"
            onClick={onClose}
            className="w-full h-9 flex items-center justify-center gap-2 px-3 rounded-md bg-primary text-primary-fg hover:opacity-90 text-xs font-medium shadow-surface transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/50"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Connect Server</span>
          </NavLink>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-1 space-y-5 overflow-y-auto" aria-label="Primary navigation">
          <div className="space-y-0.5">
            <div className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-fg-muted">
              Operations
            </div>
            {primaryNav.map(renderNavLink)}
          </div>

          <div className="space-y-0.5">
            <div className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-fg-muted">
              Administration
            </div>
            {systemNav.map(renderNavLink)}
          </div>
        </nav>

        {/* Footer Docs Link & Version */}
        <div className="p-3 border-t border-line space-y-1.5">
          <a
            href="/api/v1/docs"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium text-fg-secondary hover:text-fg hover:bg-subtle transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-fg-muted" />
            <span>OpenAPI Reference</span>
          </a>

          <div className="px-3 pt-1 flex items-center justify-between text-[11px] text-fg-muted font-mono">
            <span>AgentOps</span>
            <span className="text-signal font-medium">v2.0</span>
          </div>
        </div>
      </aside>
    </>
  );
}
