'use client';

import { useState, useEffect } from 'react';
import { Clock, Plus, AlertTriangle, CheckCircle } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { DataTable, Pagination } from '@/components/ui/DataTable';
import { Skeleton } from '@/components/ui/Skeleton';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

export default function StudentHoursPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [weeklyHours, setWeeklyHours] = useState(0);
  const [weeklyLimit, setWeeklyLimit] = useState(15);
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    projectId: '', date: format(new Date(), 'yyyy-MM-dd'),
    hours: '', description: ''
  });

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      const res = await fetch(`/api/work-logs?${params}`);
      const data = await res.json();
      setLogs(data.logs || []);
      setTotalPages(data.totalPages || 1);
      setWeeklyHours(data.weeklyHours || 0);
      setWeeklyLimit(data.weeklyLimit || 15);
    } catch {}
    setLoading(false);
  };

  const fetchProjects = async () => {
    try {
      const res = await fetch('/api/projects?limit=50');
      const data = await res.json();
      setProjects(data.projects?.filter((p) => ['allocated', 'in-progress'].includes(p.status)) || []);
    } catch {}
  };

  useEffect(() => { fetchLogs(); fetchProjects(); }, [page]);

  const submitLog = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/work-logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error);
      } else {
        toast.success('Work hours logged successfully!');
        setShowForm(false);
        setForm({ projectId: '', date: format(new Date(), 'yyyy-MM-dd'), hours: '', description: '' });
        fetchLogs();
      }
    } catch {
      toast.error('Failed to log work hours');
    }
  };

  const remaining = Math.max(0, weeklyLimit - weeklyHours);
  const pct = Math.min((weeklyHours / weeklyLimit) * 100, 100);
  const isWarning = pct >= 80;
  const isCritical = pct >= 100;

  const columns = [
    {
      key: 'date', label: 'Date',
      render: (l) => <span className="text-text-main text-sm">{formatDate(l.date)}</span>,
    },
    {
      key: 'hours', label: 'Hours',
      render: (l) => <span className="text-accent-primary font-semibold">{l.hours}h</span>,
    },
    {
      key: 'project', label: 'Project',
      render: (l) => <span className="text-text-secondary text-sm">{l.projectId?.title || '—'}</span>,
    },
    {
      key: 'description', label: 'Work Done',
      render: (l) => <span className="text-text-secondary text-sm">{l.description?.slice(0, 60)}...</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-main">Work Hours</h1>
          <p className="text-text-secondary text-sm mt-1">Log and track your daily work hours.</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          disabled={isCritical}
          className="btn-primary flex items-center gap-2 disabled:opacity-50"
        >
          <Plus className="w-4 h-4" /> Log Hours
        </button>
      </div>

      {/* Weekly Meter */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">This Week&apos;s Hours</h2>
          <span className={`font-heading text-2xl font-bold ${isCritical ? 'text-danger' : isWarning ? 'text-warning' : 'text-accent-primary'}`}>
            {weeklyHours} / {weeklyLimit}h
          </span>
        </div>

        <div className="h-3 bg-bg-muted rounded-full overflow-hidden mb-3">
          <div
            className={`h-full rounded-full transition-all duration-500 ${isCritical ? 'bg-danger' : isWarning ? 'bg-warning' : 'bg-accent-primary'}`}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-text-secondary">{Math.round(pct)}% used</span>
          <span className={`font-medium ${isCritical ? 'text-danger' : 'text-text-secondary'}`}>
            {remaining.toFixed(1)}h remaining this week
          </span>
        </div>

        {isWarning && !isCritical && (
          <div className="flex items-center gap-2 mt-3 p-3 bg-warning/10 border border-warning/20 rounded-lg">
            <AlertTriangle className="w-4 h-4 text-warning flex-shrink-0" />
            <p className="text-warning text-sm">You are approaching your weekly limit. Only {remaining.toFixed(1)} hours remaining.</p>
          </div>
        )}
        {isCritical && (
          <div className="flex items-center gap-2 mt-3 p-3 bg-danger/10 border border-danger/20 rounded-lg">
            <AlertTriangle className="w-4 h-4 text-danger flex-shrink-0" />
            <p className="text-danger text-sm">Weekly limit reached. You cannot log more hours this week.</p>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card text-center">
          <p className="font-heading text-2xl font-bold text-accent-primary">{weeklyHours}h</p>
          <p className="text-text-secondary text-sm">This Week</p>
        </div>
        <div className="card text-center">
          <p className="font-heading text-2xl font-bold text-text-main">{weeklyLimit}h</p>
          <p className="text-text-secondary text-sm">Weekly Limit</p>
        </div>
        <div className="card text-center">
          <p className={`font-heading text-2xl font-bold ${isCritical ? 'text-danger' : 'text-success'}`}>{remaining.toFixed(1)}h</p>
          <p className="text-text-secondary text-sm">Remaining</p>
        </div>
      </div>

      {/* Logs Table */}
      <div className="card">
        <h2 className="section-title mb-4">Work Log History</h2>
        <DataTable
          columns={columns}
          data={logs}
          loading={loading}
          emptyMessage="No work hours logged yet. Start logging your daily work!"
        />
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {/* Log Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-bg-card border border-border rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-start justify-between mb-5">
              <div>
                <h2 className="font-heading font-bold text-text-main">Log Work Hours</h2>
                <p className="text-text-secondary text-sm">Remaining this week: {remaining.toFixed(1)}h</p>
              </div>
              <button onClick={() => setShowForm(false)} className="text-text-secondary hover:text-text-main text-xl">×</button>
            </div>

            <form onSubmit={submitLog} className="space-y-4">
              <div>
                <label className="label">Date</label>
                <input
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  type="date"
                  max={format(new Date(), 'yyyy-MM-dd')}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="label">Hours Worked (max {remaining.toFixed(1)}h)</label>
                <input
                  value={form.hours}
                  onChange={(e) => setForm({ ...form, hours: e.target.value })}
                  type="number"
                  min={0.5}
                  max={Math.min(remaining, 12)}
                  step={0.5}
                  placeholder="e.g., 2.5"
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="label">Project (optional)</label>
                <select
                  value={form.projectId}
                  onChange={(e) => setForm({ ...form, projectId: e.target.value })}
                  className="input-field"
                >
                  <option value="">Select project</option>
                  {projects.map((p) => (
                    <option key={p._id} value={p._id}>{p.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Work Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="What did you work on today?"
                  className="input-field min-h-20 resize-none"
                  required
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1 justify-center">Log Hours</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
