'use client';

import { useState, useEffect } from 'react';
import { DollarSign, Plus, CheckCircle, XCircle, Clock } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { formatDate, formatCurrency } from '@/lib/utils';
import { StatusBadge } from '@/components/ui/Badge';
import { DataTable, Pagination } from '@/components/ui/DataTable';
import { Skeleton } from '@/components/ui/Skeleton';
import toast from 'react-hot-toast';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function StudentEarningsPage() {
  const [earnings, setEarnings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    projectId: '', amount: '', paymentDate: '',
    paymentReference: '', proofUrl: '', description: ''
  });
  const [monthlyData, setMonthlyData] = useState([]);

  const fetchEarnings = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      const res = await fetch(`/api/earnings?${params}`);
      const data = await res.json();
      setEarnings(data.earnings || []);
      setSummary(data.summary || []);
      setTotalPages(data.totalPages || 1);
    } catch {}
    setLoading(false);
  };

  const fetchProjects = async () => {
    try {
      const res = await fetch('/api/projects?status=completed&limit=50');
      const data = await res.json();
      setProjects(data.projects || []);
    } catch {}
  };

  useEffect(() => { fetchEarnings(); fetchProjects(); }, [page]);

  const getSummaryValue = (status) =>
    summary.find((s) => s._id === status)?.total || 0;

  const submitEarning = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/earnings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error);
      } else {
        toast.success('Earning submitted for verification!');
        setShowForm(false);
        setForm({ projectId: '', amount: '', paymentDate: '', paymentReference: '', proofUrl: '', description: '' });
        fetchEarnings();
      }
    } catch {
      toast.error('Failed to submit earning');
    }
  };

  const columns = [
    {
      key: 'amount',
      label: 'Amount',
      render: (e) => <span className="text-accent-primary font-semibold">{formatCurrency(e.amount)}</span>,
    },
    {
      key: 'project',
      label: 'Project',
      render: (e) => <span className="text-text-main text-sm">{e.projectId?.title || e.description || '—'}</span>,
    },
    {
      key: 'paymentDate',
      label: 'Payment Date',
      render: (e) => <span className="text-text-secondary text-sm">{formatDate(e.paymentDate)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (e) => <StatusBadge status={e.verificationStatus} />,
    },
    {
      key: 'verifiedAt',
      label: 'Verified On',
      render: (e) => e.verifiedAt
        ? <span className="text-success text-sm">{formatDate(e.verifiedAt)}</span>
        : <span className="text-text-secondary/40 text-sm">—</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-main">My Earnings</h1>
          <p className="text-text-secondary text-sm mt-1">Track and submit your project earnings for verification.</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Submit Earning
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Verified Earnings', value: getSummaryValue('verified'), color: 'text-success', icon: CheckCircle },
          { label: 'Pending Verification', value: getSummaryValue('pending'), color: 'text-warning', icon: Clock },
          { label: 'Rejected', value: getSummaryValue('rejected'), color: 'text-danger', icon: XCircle },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="card">
              <div className="flex items-center gap-3 mb-2">
                <Icon className={`w-5 h-5 ${s.color}`} />
                <span className="text-text-secondary text-sm">{s.label}</span>
              </div>
              <p className={`font-heading text-2xl font-bold ${s.color}`}>{formatCurrency(s.value)}</p>
            </div>
          );
        })}
      </div>

      {/* Table */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">Transaction History</h2>
        </div>
        <DataTable
          columns={columns}
          data={earnings}
          loading={loading}
          emptyMessage="No earnings submitted yet. Complete projects and submit your earnings!"
        />
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {/* Submit Earning Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-bg-card border border-border rounded-2xl p-6 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-5">
              <div>
                <h2 className="font-heading font-bold text-text-main">Submit Earning</h2>
                <p className="text-text-secondary text-sm">Fill in the payment details for verification.</p>
              </div>
              <button onClick={() => setShowForm(false)} className="text-text-secondary hover:text-text-main text-xl">×</button>
            </div>

            <form onSubmit={submitEarning} className="space-y-4">
              <div>
                <label className="label">Related Project (optional)</label>
                <select
                  value={form.projectId}
                  onChange={(e) => setForm({ ...form, projectId: e.target.value })}
                  className="input-field"
                >
                  <option value="">Select a project</option>
                  {projects.map((p) => (
                    <option key={p._id} value={p._id}>{p.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Amount (₹)</label>
                <input
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  type="number"
                  min={1}
                  placeholder="e.g., 5000"
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="label">Payment Date</label>
                <input
                  value={form.paymentDate}
                  onChange={(e) => setForm({ ...form, paymentDate: e.target.value })}
                  type="date"
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="label">Transaction Reference</label>
                <input
                  value={form.paymentReference}
                  onChange={(e) => setForm({ ...form, paymentReference: e.target.value })}
                  placeholder="e.g., UTR123456 or Invoice #001"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label">Proof URL (screenshot/receipt link)</label>
                <input
                  value={form.proofUrl}
                  onChange={(e) => setForm({ ...form, proofUrl: e.target.value })}
                  placeholder="https://drive.google.com/..."
                  type="url"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Brief description of the earning..."
                  className="input-field min-h-16 resize-none"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1 justify-center">Submit for Verification</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
