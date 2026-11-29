'use client';

import { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Shield, AlertTriangle, Clock } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { Skeleton } from '@/components/ui/Skeleton';

export default function StudentCalendarPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const res = await fetch('/api/academic-events');
        const data = await res.json();
        setEvents(data.events || []);
      } catch {}
      setLoading(false);
    };
    fetchEvents();
  }, []);

  const now = new Date();
  const activeBlackouts = events.filter(
    (e) => new Date(e.startDate) <= now && new Date(e.endDate) >= now && (e.restrictAllocations || e.restrictNewWork)
  );
  const upcomingEvents = events.filter((e) => new Date(e.endDate) >= now);
  const pastEvents = events.filter((e) => new Date(e.endDate) < now);

  const eventTypeBadge = (type) => {
    const map = {
      examination: 'badge-danger',
      'internal-exam': 'badge-warning',
      'practical-exam': 'badge-warning',
      'academic-break': 'badge-accent',
      restricted: 'badge-danger',
    };
    return map[type] || 'badge-muted';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text-main">Academic Calendar</h1>
        <p className="text-text-secondary text-sm mt-1">
          View examination schedules, blackout periods, and institutional academic safeguards.
        </p>
      </div>

      {/* Active Blackout Warning */}
      {activeBlackouts.length > 0 && (
        <div className="p-4 rounded-xl bg-danger/10 border border-danger/30 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-danger flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-heading font-semibold text-danger text-sm">Active Academic Blackout Period</h3>
            <p className="text-xs text-text-main mt-1">
              {activeBlackouts[0].title} ({formatDate(activeBlackouts[0].startDate)} – {formatDate(activeBlackouts[0].endDate)}).
              New project allocations and bids are temporarily restricted to protect your academic focus.
            </p>
          </div>
        </div>
      )}

      {/* Upcoming Events */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-accent-primary" /> Upcoming Academic Events
          </h2>
          <span className="badge-accent">{upcomingEvents.length} Upcoming</span>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
          </div>
        ) : upcomingEvents.length > 0 ? (
          <div className="space-y-3">
            {upcomingEvents.map((ev) => (
              <div key={ev._id} className="p-4 bg-bg-card-secondary rounded-xl border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-heading font-semibold text-text-main text-sm">{ev.title}</h3>
                    <span className={eventTypeBadge(ev.eventType)}>{ev.eventType.replace(/-/g, ' ')}</span>
                  </div>
                  {ev.description && <p className="text-xs text-text-secondary">{ev.description}</p>}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {ev.restrictAllocations && (
                      <span className="text-xs text-danger flex items-center gap-1">
                        <Shield className="w-3 h-3" /> Allocations Restricted
                      </span>
                    )}
                    {ev.restrictNewWork && (
                      <span className="text-xs text-warning flex items-center gap-1">
                        <Clock className="w-3 h-3" /> New Work Restricted
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-left sm:text-right flex-shrink-0">
                  <p className="text-xs text-text-main font-medium">
                    {formatDate(ev.startDate)} – {formatDate(ev.endDate)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-text-secondary">
            <CalendarIcon className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No upcoming academic events scheduled.</p>
          </div>
        )}
      </div>

      {/* Past Events */}
      {pastEvents.length > 0 && (
        <div className="card">
          <h2 className="section-title mb-4">Past Events</h2>
          <div className="space-y-2">
            {pastEvents.map((ev) => (
              <div key={ev._id} className="p-3 bg-bg-card-secondary/50 rounded-lg border border-border/50 flex items-center justify-between">
                <div>
                  <p className="text-sm text-text-secondary font-medium">{ev.title}</p>
                  <span className="text-xs text-text-secondary/60 capitalize">{ev.eventType.replace(/-/g, ' ')}</span>
                </div>
                <span className="text-xs text-text-secondary/60">{formatDate(ev.startDate)} – {formatDate(ev.endDate)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
