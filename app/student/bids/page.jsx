'use client';

import { useState, useEffect } from 'react';
import { FileText, ArrowRight, ChevronRight } from 'lucide-react';
import { formatDate, formatCurrency } from '@/lib/utils';
import { StatusBadge } from '@/components/ui/Badge';
import { DataTable, Pagination } from '@/components/ui/DataTable';
import toast from 'react-hot-toast';

export default function StudentBidsPage() {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchBids = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (statusFilter) params.append('status', statusFilter);
      const res = await fetch(`/api/bids?${params}`);
      const data = await res.json();
      setBids(data.bids || []);
      setTotalPages(data.totalPages || 1);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchBids(); }, [page, statusFilter]);

  const withdrawBid = async (bidId) => {
    if (!confirm('Are you sure you want to withdraw this bid?')) return;
    try {
      const res = await fetch(`/api/bids/${bidId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'withdraw' }),
      });
      if (res.ok) {
        toast.success('Bid withdrawn');
        fetchBids();
      } else {
        const data = await res.json();
        toast.error(data.error);
      }
    } catch {
      toast.error('Failed to withdraw bid');
    }
  };

  const columns = [
    {
      key: 'opportunity',
      label: 'Opportunity',
      render: (bid) => (
        <div>
          <p className="text-text-main font-medium text-sm">{bid.opportunityId?.title || '—'}</p>
          <p className="text-text-secondary text-xs">{bid.opportunityId?.category}</p>
        </div>
      ),
    },
    {
      key: 'proposedAmount',
      label: 'Proposed Amount',
      render: (bid) => <span className="text-accent-primary font-medium">{formatCurrency(bid.proposedAmount)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (bid) => <StatusBadge status={bid.status} />,
    },
    {
      key: 'submittedAt',
      label: 'Submitted',
      render: (bid) => <span className="text-text-secondary text-sm">{formatDate(bid.createdAt)}</span>,
    },
    {
      key: 'reviewedAt',
      label: 'Reviewed',
      render: (bid) => bid.reviewedAt ? (
        <span className="text-text-secondary text-sm">{formatDate(bid.reviewedAt)}</span>
      ) : <span className="text-text-secondary/40 text-sm">—</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (bid) => (
        <div className="flex gap-2">
          {['pending', 'shortlisted'].includes(bid.status) && (
            <button
              onClick={() => withdrawBid(bid._id)}
              className="text-xs text-danger hover:text-danger/80 font-medium"
            >
              Withdraw
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text-main">My Bids</h1>
        <p className="text-text-secondary text-sm mt-1">Track all your submitted project bids.</p>
      </div>

      {/* Pipeline */}
      <div className="card">
        <h2 className="section-title mb-4">Bid Pipeline</h2>
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {[
            { label: 'Submitted', key: 'pending', color: 'text-warning' },
            { label: 'Shortlisted', key: 'shortlisted', color: 'text-accent-primary' },
            { label: 'Accepted', key: 'accepted', color: 'text-success' },
            { label: 'Rejected', key: 'rejected', color: 'text-danger' },
          ].map((stage, i) => {
            const count = bids.filter((b) => b.status === stage.key).length;
            return (
              <div key={stage.key} className="flex items-center gap-2 flex-shrink-0">
                <div className="bg-bg-card-secondary border border-border rounded-xl px-4 py-3 text-center min-w-24">
                  <p className={`font-heading text-2xl font-bold ${stage.color}`}>{count}</p>
                  <p className="text-text-secondary text-xs">{stage.label}</p>
                </div>
                {i < 3 && <ChevronRight className="w-4 h-4 text-border flex-shrink-0" />}
              </div>
            );
          })}
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap">
        {['', 'pending', 'shortlisted', 'accepted', 'rejected', 'withdrawn'].map((s) => (
          <button
            key={s}
            onClick={() => { setStatusFilter(s); setPage(1); }}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              statusFilter === s
                ? 'bg-accent-primary text-bg-main'
                : 'bg-bg-card-secondary border border-border text-text-secondary hover:border-accent-primary/40'
            }`}
          >
            {s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All Bids'}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="card">
        <DataTable
          columns={columns}
          data={bids}
          loading={loading}
          emptyMessage="No bids found. Browse opportunities to submit your first bid!"
        />
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {/* Review notes */}
      {bids.some((b) => b.reviewNotes) && (
        <div className="card">
          <h2 className="section-title mb-4">Review Feedback</h2>
          <div className="space-y-3">
            {bids.filter((b) => b.reviewNotes).map((bid) => (
              <div key={bid._id} className="p-3.5 bg-bg-card-secondary rounded-xl border border-border">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-medium text-text-main">{bid.opportunityId?.title}</p>
                  <StatusBadge status={bid.status} />
                </div>
                <p className="text-xs text-text-secondary italic">"{bid.reviewNotes}"</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
