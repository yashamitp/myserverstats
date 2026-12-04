import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { useSocket } from '../contexts/SocketContext';
import {
  Bell,
  Check,
  CheckCheck,
  AlertTriangle,
  AlertCircle,
  Info,
  Clock,
  ExternalLink,
  X
} from 'lucide-react';
import { formatTimeAgo } from '../utils/formatters';

export default function NotificationBell() {
  const { unreadNotificationCount, setUnreadNotificationCount, recentNotifications } = useSocket();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all', 'unread', 'critical'
  const [isLoading, setIsLoading] = useState(false);
  const dropdownRef = useRef(null);

  // Fetch initial unread count
  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res = await api.getUnreadNotificationCount();
        if (res?.data?.unreadCount !== undefined) {
          setUnreadNotificationCount(res.data.unreadCount);
        }
      } catch (e) {}
    };
    fetchUnread();
  }, []);

  // Update list when socket receives new notification
  useEffect(() => {
    if (recentNotifications.length > 0) {
      setNotifications((prev) => {
        const ids = new Set(prev.map((n) => n._id));
        const newItems = recentNotifications.filter((n) => !ids.has(n._id));
        return [...newItems, ...prev].slice(0, 50);
      });
    }
  }, [recentNotifications]);

  // Load notifications when dropdown opens
  const loadNotifications = async () => {
    setIsLoading(true);
    try {
      const params = {};
      if (filter === 'unread') params.isRead = 'false';
      if (filter === 'critical') params.severity = 'critical';

      const res = await api.getNotifications(params);
      setNotifications(res?.data?.notifications || []);
      if (res?.data?.unreadCount !== undefined) {
        setUnreadNotificationCount(res.data.unreadCount);
      }
    } catch (e) {
      console.error('Failed to load notifications:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadNotifications();
    }
  }, [isOpen, filter]);

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleMarkAsRead = async (id, e) => {
    e.stopPropagation();
    try {
      await api.markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
      );
      setUnreadNotificationCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Failed to mark notification read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadNotificationCount(0);
    } catch (err) {
      console.error('Failed to mark all read:', err);
    }
  };

  const getSeverityIcon = (sev) => {
    switch (sev) {
      case 'critical':
        return <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />;
      default:
        return <Info className="w-4 h-4 text-signal shrink-0" />;
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications"
        aria-expanded={isOpen}
        className="relative inline-flex items-center justify-center w-8 h-8 rounded-md border border-line bg-surface text-fg-secondary hover:text-fg hover:bg-subtle transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/50"
      >
        <Bell className="w-4 h-4" />
        {unreadNotificationCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 flex items-center justify-center rounded-full bg-rose-600 text-white text-[10px] font-mono tabular-nums font-semibold">
            {unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
          </span>
        )}
      </button>

      {/* Notifications Popover Dropdown */}
      {isOpen && (
        <div className="fixed sm:absolute inset-x-3 sm:inset-x-auto sm:right-0 top-14 sm:top-full mt-2 sm:w-96 bg-surface border border-line rounded-lg shadow-popover z-50 overflow-hidden flex flex-col max-h-[80vh] sm:max-h-[480px]">
          {/* Header */}
          <div className="px-4 py-3 border-b border-line flex items-center justify-between bg-subtle/50">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-xs text-fg">Notifications</span>
              {unreadNotificationCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-md text-[11px] font-mono tabular-nums font-medium bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                  {unreadNotificationCount} new
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {unreadNotificationCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllAsRead}
                  title="Mark all as read"
                  className="text-xs text-signal hover:opacity-80 flex items-center gap-1 transition-opacity font-medium"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Mark all read</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close notifications"
                className="p-1 rounded-md text-fg-muted hover:text-fg hover:bg-subtle"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Filter Bar */}
          <div className="px-3 py-2 bg-canvas/50 border-b border-line flex items-center gap-1 text-xs">
            {[
              { id: 'all', label: 'All' },
              { id: 'unread', label: 'Unread' },
              { id: 'critical', label: 'Critical' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`px-2.5 py-1 rounded-md transition-colors ${
                  filter === item.id
                    ? 'bg-surface text-fg font-medium border border-line shadow-surface'
                    : 'text-fg-secondary hover:text-fg border border-transparent'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Notification List */}
          <div className="overflow-y-auto divide-y divide-line flex-1">
            {isLoading ? (
              <div className="p-8 text-center text-xs text-fg-muted">
                Loading notifications...
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-8 text-center text-xs text-fg-muted flex flex-col items-center gap-2">
                <Bell className="w-5 h-5 text-fg-muted/60" />
                <span>No notifications in this view</span>
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif._id}
                  className={`p-3.5 transition-colors flex items-start gap-3 hover:bg-subtle/60 ${
                    !notif.isRead ? 'bg-signal/[0.04]' : ''
                  }`}
                >
                  <div className="mt-0.5">{getSeverityIcon(notif.severity)}</div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className={`text-xs font-semibold truncate ${!notif.isRead ? 'text-fg' : 'text-fg-secondary'}`}>
                        {notif.title}
                      </h4>
                      {!notif.isRead && (
                        <button
                          type="button"
                          onClick={(e) => handleMarkAsRead(notif._id, e)}
                          title="Mark as read"
                          aria-label="Mark as read"
                          className="text-fg-muted hover:text-fg p-0.5 rounded"
                        >
                          <Check className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    <p className="text-xs text-fg-secondary mt-1 line-clamp-2 leading-relaxed">
                      {notif.message}
                    </p>

                    <div className="flex items-center justify-between mt-2 text-[11px] text-fg-muted">
                      <span className="flex items-center gap-1 tabular-nums">
                        <Clock className="w-3 h-3" />
                        {formatTimeAgo(notif.createdAt)}
                      </span>

                      {notif.link && (
                        <Link
                          to={notif.link}
                          onClick={() => setIsOpen(false)}
                          className="text-signal hover:opacity-80 font-medium flex items-center gap-0.5"
                        >
                          <span>View</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
