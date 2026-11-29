'use client';

import { useState, useEffect } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { formatRelativeTime, cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/Skeleton';
import toast from 'react-hot-toast';
import { NOTIFICATIONS_UPDATED_EVENT } from '@/lib/constants';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetch('/api/notifications?limit=50')
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to fetch notifications');
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      })
      .catch(() => {
        if (!cancelled) toast.error('Unable to load notifications');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const handleNotificationsUpdated = (event) => {
      if (event.detail?.allRead) {
        setNotifications((prev) => prev.map((notification) => ({ ...notification, readStatus: true })));
        setUnreadCount(0);
      }
    };

    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, handleNotificationsUpdated);
    return () => window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, handleNotificationsUpdated);
  }, []);

  const markRead = async (id) => {
    try {
      const res = await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: [id] }),
      });
      if (!res.ok) throw new Error('Failed to mark notification as read');
      const nextUnreadCount = Math.max(0, unreadCount - 1);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, readStatus: true } : n))
      );
      setUnreadCount(nextUnreadCount);
      window.dispatchEvent(new CustomEvent(NOTIFICATIONS_UPDATED_EVENT, {
        detail: { unreadCount: nextUnreadCount, readId: id },
      }));
    } catch {
      toast.error('Unable to mark notification as read');
    }
  };

  const markAllRead = async () => {
    try {
      const res = await fetch('/api/notifications/mark-all-read', { method: 'POST' });
      if (!res.ok) throw new Error('Failed to mark notifications as read');
      setNotifications((prev) => prev.map((n) => ({ ...n, readStatus: true })));
      setUnreadCount(0);
      window.dispatchEvent(new CustomEvent(NOTIFICATIONS_UPDATED_EVENT, {
        detail: { unreadCount: 0, allRead: true },
      }));
      toast.success('All notifications marked as read');
    } catch {
      toast.error('Unable to mark notifications as read');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-main">Notifications</h1>
          <p className="text-text-secondary text-sm mt-1">
            {unreadCount} unread notification{unreadCount === 1 ? '' : 's'}
          </p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="btn-secondary text-xs">
            <CheckCheck className="w-4 h-4" /> Mark all as read
          </button>
        )}
      </div>

      <div className="card space-y-2">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-16 rounded-lg" />)}
          </div>
        ) : notifications.length > 0 ? (
          notifications.map((n) => (
            <div
              key={n._id}
              onClick={() => !n.readStatus && markRead(n._id)}
              className={cn(
                'p-4 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-4',
                !n.readStatus
                  ? 'bg-accent-primary/5 border-accent-primary/25'
                  : 'bg-bg-card-secondary border-border opacity-80'
              )}
            >
              <div className="flex items-start gap-3">
                <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${!n.readStatus ? 'bg-accent-primary' : 'bg-border'}`} />
                <div>
                  <p className="text-sm font-medium text-text-main">{n.title}</p>
                  <p className="text-xs text-text-secondary mt-0.5">{n.message}</p>
                  <p className="text-[11px] text-text-secondary/60 mt-1.5">
                    {formatRelativeTime(n.createdAt)} • <span className="capitalize">{n.type}</span>
                  </p>
                </div>
              </div>
              {!n.readStatus && (
                <span className="badge-accent text-[10px] flex-shrink-0">New</span>
              )}
            </div>
          ))
        ) : (
          <div className="text-center py-14 text-text-secondary">
            <Bell className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">You&apos;re all caught up!</p>
          </div>
        )}
      </div>
    </div>
  );
}
