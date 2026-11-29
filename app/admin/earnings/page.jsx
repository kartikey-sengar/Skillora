'use client';

import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, ExternalLink, Eye, X } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { StatusBadge } from '@/components/ui/Badge';
import { DataTable, Pagination } from '@/components/ui/DataTable';
import toast from 'react-hot-toast';

export default function AdminEarningsPage() {
  const [earnings, setEarnings] = useState([]);
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState('');

  const fetchEarnings = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (statusFilter) params.append('status', statusFilter);
      const res = await fetch(`/api/earnings?${params}`);
      const data = await res.json();
      setEarnings(data.earnings || []);
      setSummary(data.summary || []);
      setTotalPages(data.totalPages || 1);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchEarnings(); }, [page, statusFilter]);

  const handleDecision = async (id, action) => {
    try {
      const res = await fetch(`/api/earnings/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, verificationNotes: notes }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(action === 'verify' ? 'Earning verified!' : 'Earning rejected');
        setSelected(null);
        setNotes('');
        fetchEarnings();
      } else {
        toast.error(data.error || 'Failed to update');
      }
    } catch {
      toast.error('Failed to update');
    }
  };

  const getSum = (status) => summary.find((s) => s._id === status)?.total || 0;

  const columns = [
    {
      key: 'student',
      label: 'Student',
      render: (e) => (
        <div>
          <p className="text-text-main font-medium">{e.studentId?.name}</p>
          <p className="text-text-secondary text-xs">{e.studentId?.studentId} • {e.studentId?.department}</p>
        </div>
      ),
    },
    {
      key: 'project',
      label: 'Project / Reference',
      render: (e) => (
        <div>
          <p className="text-text-main text-sm">{e.projectId?.title || e.description || '—'}</p>
          <p className="text-text-secondary text-xs">{e.paymentReference || 'No ref'}</p>
        </div>
      ),
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (e) => <span className="text-accent-primary font-semibold">{formatCurrency(e.amount)}</span>,
    },
    {
      key: 'date',
      label: 'Payment Date',
      render: (e) => <span className="text-xs text-text-secondary">{formatDate(e.paymentDate)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (e) => <StatusBadge status={e.verificationStatus} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (e) => (
        <button
          onClick={() => { setSelected(e); setNotes(e.verificationNotes || ''); }}
          className="btn-secondary text-xs px-3 py-1.5"
        >
          <Eye className="w-3.5 h-3.5" /> Review
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text-main">Earnings Verification</h1>
        <p className="text-text-secondary text-sm mt-1">Audit payment proofs and verify student earnings for official analytics.</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="card">
          <p className="text-xs text-text-secondary">Total Verified</p>
          <p className="font-heading text-2xl font-bold text-success mt-1">{formatCurrency(getSum('verified'))}</p>
        </div>
        <div className="card">
          <p className="text-xs text-text-secondary">Pending Verification</p>
          <p className="font-heading text-2xl font-bold text-warning mt-1">{formatCurrency(getSum('pending'))}</p>
        </div>
        <div className="card">
          <p className="text-xs text-text-secondary">Rejected Submissions</p>
          <p className="font-heading text-2xl font-bold text-danger mt-1">{formatCurrency(getSum('rejected'))}</p>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {['', 'pending', 'verified', 'rejected'].map((s) => (
          <button
            key={s}
            onClick={() => { setStatusFilter(s); setPage(1); }}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              statusFilter === s
                ? 'bg-accent-primary text-bg-main'
                : 'bg-bg-card-secondary border border-border text-text-secondary hover:border-accent-primary/40'
            }`}
          >
            {s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All'}
          </button>
        ))}
      </div>

      <div className="card">
        <DataTable columns={columns} data={earnings} loading={loading} emptyMessage="No earning submissions found." />
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-bg-card border border-border rounded-2xl p-6 w-full max-w-md">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="font-heading font-bold text-lg text-text-main">Verify Earning</h2>
                <p className="text-xs text-text-secondary">{selected.studentId?.name} ({selected.studentId?.studentId})</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-text-secondary hover:text-text-main">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="p-3 bg-bg-card-secondary rounded-xl border border-border space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-text-secondary">Amount</span>
                  <span className="text-accent-primary font-bold">{formatCurrency(selected.amount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Payment Date</span>
                  <span className="text-text-main">{formatDate(selected.paymentDate)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-text-secondary">Reference</span>
                  <span className="text-text-main font-mono text-xs">{selected.paymentReference || '—'}</span>
                </div>
                {selected.proofUrl && (
                  <div className="pt-2 border-t border-border">
                    <a
                      href={selected.proofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 text-xs text-accent-primary hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> View Payment Proof
                    </a>
                  </div>
                )}
              </div>

              {selected.verificationStatus !== 'verified' && (
                <>
                  <div>
                    <label className="label">Verification Notes</label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Add verification remarks or rejection reason..."
                      className="input-field min-h-20 resize-none"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => handleDecision(selected._id, 'verify')} className="btn-primary flex-1 justify-center">
                      <CheckCircle className="w-4 h-4" /> Verify
                    </button>
                    <button onClick={() => handleDecision(selected._id, 'reject')} className="btn-danger flex-1 justify-center">
                      <XCircle className="w-4 h-4" /> Reject
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
