'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { Bell, Search, ChevronDown, LogOut, User, Settings, X } from 'lucide-react';
import { cn, getInitials, formatRelativeTime } from '@/lib/utils';
import { NOTIFICATIONS_UPDATED_EVENT } from '@/lib/constants';
import toast from 'react-hot-toast';

export function Topbar({ user }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const pathname = usePathname();
  const dropRef = useRef(null);
  const notifRef = useRef(null);

  // Get page title from pathname
  const getPageTitle = () => {
    const parts = pathname.split('/').filter(Boolean);
    if (parts.length === 0) return 'Dashboard';
    const last = parts[parts.length - 1];
    return last.charAt(0).toUpperCase() + last.slice(1).replace(/-/g, ' ');
  };

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch('/api/notifications?limit=5');
        const data = await res.json();
        if (data.notifications) {
          setNotifications(data.notifications);
          setUnreadCount(data.unreadCount || 0);
        }
      } catch {}
    };
    fetchNotifications();

    const handleNotificationsUpdated = (event) => {
      const { unreadCount: count, readId, allRead } = event.detail || {};
      if (typeof count === 'number') setUnreadCount(count);
      if (allRead) {
        setNotifications((prev) => prev.map((notification) => ({ ...notification, readStatus: true })));
      } else if (readId) {
        setNotifications((prev) =>
          prev.map((notification) =>
            notification._id === readId ? { ...notification, readStatus: true } : notification
          )
        );
      }
    };

    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, handleNotificationsUpdated);
    return () => window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, handleNotificationsUpdated);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDropdownOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const markAllRead = async () => {
    try {
      const res = await fetch('/api/notifications/mark-all-read', { method: 'POST' });
      if (!res.ok) throw new Error('Failed to mark notifications as read');
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, readStatus: true })));
      window.dispatchEvent(new CustomEvent(NOTIFICATIONS_UPDATED_EVENT, {
        detail: { unreadCount: 0, allRead: true },
      }));
    } catch {
      toast.error('Unable to mark notifications as read');
    }
  };

  const rolePrefix = user?.role === 'admin' ? '/admin' : '/student';

  return (
    <header className="h-14 bg-bg-sidebar border-b border-border flex items-center px-4 lg:px-6 gap-4 flex-shrink-0 sticky top-0 z-30">
      {/* Mobile spacer for menu button */}
      <div className="lg:hidden w-10" />

      {/* Page title / breadcrumb */}
      <div className="flex-1">
        <h1 className="font-heading font-semibold text-text-main text-base">
          {getPageTitle()}
        </h1>
      </div>

      {/* Right section */}
      <div className="flex items-center gap-2">
        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            className="relative w-9 h-9 flex items-center justify-center rounded-lg text-text-secondary hover:text-text-main hover:bg-bg-card-secondary transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-accent-primary text-bg-main text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-11 w-80 bg-bg-card border border-border rounded-xl shadow-2xl z-50 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <span className="font-heading font-semibold text-sm">Notifications</span>
                {unreadCount > 0 && (
                  <button onClick={markAllRead} className="text-xs text-accent-primary hover:text-accent-secondary">
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-text-secondary text-sm">
                    No notifications
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n._id}
                      className={cn(
                        'px-4 py-3 border-b border-border/40 hover:bg-bg-card-secondary/50 transition-colors',
                        !n.readStatus && 'bg-accent-primary/5'
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          {!n.readStatus && (
                            <span className="inline-block w-1.5 h-1.5 rounded-full bg-accent-primary mr-1.5 mb-0.5" />
                          )}
                          <p className="text-sm text-text-main font-medium leading-tight truncate">{n.title}</p>
                          <p className="text-xs text-text-secondary mt-0.5 leading-tight">{n.message}</p>
                        </div>
                      </div>
                      <p className="text-xs text-text-secondary/60 mt-1">
                        {formatRelativeTime(n.createdAt)}
                      </p>
                    </div>
                  ))
                )}
              </div>
              <Link
                href={`${rolePrefix}/notifications`}
                className="block text-center py-2.5 text-xs text-accent-primary hover:text-accent-secondary border-t border-border"
                onClick={() => setNotifOpen(false)}
              >
                View all notifications
              </Link>
            </div>
          )}
        </div>

        {/* Profile dropdown */}
        <div className="relative" ref={dropRef}>
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-bg-card-secondary transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent-primary to-accent-secondary flex items-center justify-center text-bg-main text-xs font-bold">
              {getInitials(user?.name)}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-text-main leading-none">{user?.name?.split(' ')[0]}</p>
              <p className="text-xs text-text-secondary capitalize">{user?.role}</p>
            </div>
            <ChevronDown className={cn('w-3 h-3 text-text-secondary transition-transform', dropdownOpen && 'rotate-180')} />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 top-11 w-48 bg-bg-card border border-border rounded-xl shadow-2xl z-50 overflow-hidden py-1">
              <Link
                href={`${rolePrefix}/profile`}
                className="flex items-center gap-3 px-4 py-2.5 text-sm text-text-secondary hover:text-text-main hover:bg-bg-card-secondary transition-colors"
                onClick={() => setDropdownOpen(false)}
              >
                <User className="w-4 h-4" />
                Profile
              </Link>
              <Link
                href={`${rolePrefix}/settings`}
                className="flex items-center gap-3 px-4 py-2.5 text-sm text-text-secondary hover:text-text-main hover:bg-bg-card-secondary transition-colors"
                onClick={() => setDropdownOpen(false)}
              >
                <Settings className="w-4 h-4" />
                Settings
              </Link>
              <div className="border-t border-border my-1" />
              <button
                onClick={() => signOut({ callbackUrl: '/login' })}
                className="flex items-center gap-3 px-4 py-2.5 text-sm text-danger hover:bg-danger/10 transition-colors w-full text-left"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
