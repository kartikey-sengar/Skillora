'use client';

import { useState, useEffect } from 'react';
import { Clock, Save, AlertTriangle } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { DataTable, Pagination } from '@/components/ui/DataTable';
import toast from 'react-hot-toast';

export default function AdminWorkHoursPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [weeklyLimit, setWeeklyLimit] = useState(15);
  const [savingLimit, setSavingLimit] = useState(false);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/work-logs?page=${page}&limit=15`);
      const data = await res.json();
      setLogs(data.logs || []);
      setTotalPages(data.totalPages || 1);
      setWeeklyLimit(data.weeklyLimit || 15);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchLogs(); }, [page]);

  const updateLimit = async (e) => {
    e.preventDefault();
    setSavingLimit(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ weeklyHourLimit: Number(weeklyLimit) }),
      });
      if (res.ok) {
        toast.success(`Weekly hour limit updated to ${weeklyLimit}h`);
      } else {
        toast.error('Failed to update limit');
      }
    } catch {
      toast.error('Failed to update limit');
    }
    setSavingLimit(false);
  };

  const columns = [
    {
      key: 'student',
      label: 'Student',
      render: (l) => (
        <div>
          <p className="text-text-main font-medium">{l.studentId?.name}</p>
          <p className="text-text-secondary text-xs">{l.studentId?.studentId}</p>
        </div>
      ),
    },
    {
      key: 'project',
      label: 'Project',
      render: (l) => <span className="text-text-secondary text-sm">{l.projectId?.title || 'General'}</span>,
    },
    {
      key: 'hours',
      label: 'Hours',
      render: (l) => <span className="text-accent-primary font-semibold">{l.hours}h</span>,
    },
    {
      key: 'date',
      label: 'Date',
      render: (l) => <span className="text-text-secondary text-xs">{formatDate(l.date)}</span>,
    },
    {
      key: 'description',
      label: 'Description',
      render: (l) => <span className="text-text-secondary text-xs">{l.description?.slice(0, 70)}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text-main">Work Hour Monitoring</h1>
        <p className="text-text-secondary text-sm mt-1">
          Configure weekly working-hour caps and monitor student work logs to prevent academic disruption.
        </p>
      </div>

      {/* Weekly Limit Config */}
      <form onSubmit={updateLimit} className="card flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex-1 max-w-sm">
          <label className="label">Global Weekly Work-Hour Limit (Hours / Week)</label>
          <input
            type="number"
            min={1}
            max={40}
            value={weeklyLimit}
            onChange={(e) => setWeeklyLimit(e.target.value)}
            className="input-field"
          />
        </div>
        <button type="submit" disabled={savingLimit} className="btn-primary">
          <Save className="w-4 h-4" /> {savingLimit ? 'Saving...' : 'Update Weekly Limit'}
        </button>
      </form>

      <div className="card">
        <h2 className="section-title mb-4">All Student Work Logs</h2>
        <DataTable columns={columns} data={logs} loading={loading} emptyMessage="No work logs recorded yet." />
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>
    </div>
  );
}
