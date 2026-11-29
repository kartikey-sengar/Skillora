'use client';

import { useState, useEffect } from 'react';
import { Shield, Plus, Trash2, X } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { DataTable } from '@/components/ui/DataTable';
import toast from 'react-hot-toast';

export default function AdminSafeguardsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    title: '',
    eventType: 'examination',
    startDate: '',
    endDate: '',
    description: '',
    restrictAllocations: true,
    restrictNewWork: false,
  });

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/academic-events');
      const data = await res.json();
      setEvents(data.events || []);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchEvents(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/academic-events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success('Academic safeguard event created');
        setShowModal(false);
        setForm({
          title: '',
          eventType: 'examination',
          startDate: '',
          endDate: '',
          description: '',
          restrictAllocations: true,
          restrictNewWork: false,
        });
        fetchEvents();
      } else {
        toast.error('Failed to create event');
      }
    } catch {
      toast.error('Failed to create event');
    }
  };

  const deleteEvent = async (id) => {
    try {
      const res = await fetch(`/api/academic-events/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Event removed');
        fetchEvents();
      }
    } catch {
      toast.error('Failed to remove event');
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Event',
      render: (e) => (
        <div>
          <p className="text-text-main font-medium">{e.title}</p>
          <p className="text-text-secondary text-xs capitalize">{e.eventType.replace(/-/g, ' ')}</p>
        </div>
      ),
    },
    {
      key: 'dates',
      label: 'Period',
      render: (e) => (
        <span className="text-xs text-text-main">
          {formatDate(e.startDate)} – {formatDate(e.endDate)}
        </span>
      ),
    },
    {
      key: 'restrictions',
      label: 'Restrictions',
      render: (e) => (
        <div className="flex gap-1.5">
          {e.restrictAllocations && <span className="badge-danger">No Allocations</span>}
          {e.restrictNewWork && <span className="badge-warning">No New Work</span>}
          {!e.restrictAllocations && !e.restrictNewWork && <span className="badge-muted">Advisory</span>}
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (e) => (
        <button onClick={() => deleteEvent(e._id)} className="p-1.5 rounded-lg bg-danger/10 text-danger hover:bg-danger/20">
          <Trash2 className="w-4 h-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-main">Academic Safeguards</h1>
          <p className="text-text-secondary text-sm mt-1">
            Schedule examination blackout periods and enforce project allocation restrictions.
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> Add Blackout Event
        </button>
      </div>

      <div className="card">
        <DataTable columns={columns} data={events} loading={loading} emptyMessage="No academic events configured." />
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-bg-card border border-border rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading font-bold text-lg text-text-main">Add Academic Event</h2>
              <button onClick={() => setShowModal(false)} className="text-text-secondary hover:text-text-main">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Event Title</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="End Semester Examinations" className="input-field" required />
              </div>
              <div>
                <label className="label">Event Type</label>
                <select value={form.eventType} onChange={(e) => setForm({ ...form, eventType: e.target.value })} className="input-field">
                  <option value="examination">Examination</option>
                  <option value="internal-exam">Internal Exam</option>
                  <option value="practical-exam">Practical Exam</option>
                  <option value="academic-break">Academic Break</option>
                  <option value="restricted">Restricted Period</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Start Date</label>
                  <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="label">End Date</label>
                  <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="input-field" required />
                </div>
              </div>
              <div>
                <label className="label">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field min-h-16 resize-none" />
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-text-main cursor-pointer">
                  <input type="checkbox" checked={form.restrictAllocations} onChange={(e) => setForm({ ...form, restrictAllocations: e.target.checked })} className="accent-[#00E59B]" />
                  Restrict new project allocations &amp; bids
                </label>
                <label className="flex items-center gap-2 text-sm text-text-main cursor-pointer">
                  <input type="checkbox" checked={form.restrictNewWork} onChange={(e) => setForm({ ...form, restrictNewWork: e.target.checked })} className="accent-[#00E59B]" />
                  Restrict new work commitments
                </label>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
                <button type="submit" className="btn-primary flex-1 justify-center">Create Event</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
