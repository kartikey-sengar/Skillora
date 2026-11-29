'use client';

import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Star, ChevronRight, Eye, X } from 'lucide-react';
import { formatCurrency, formatDate, getTierBadge } from '@/lib/utils';
import { StatusBadge } from '@/components/ui/Badge';
import { DataTable, Pagination } from '@/components/ui/DataTable';
import toast from 'react-hot-toast';

export default function AdminBidDeskPage() {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedBid, setSelectedBid] = useState(null);
  const [reviewNotes, setReviewNotes] = useState('');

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

  const handleAction = async (bidId, action, notes = '') => {
    try {
      const res = await fetch(`/api/bids/${bidId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, reviewNotes: notes }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Action failed');
      } else {
        const labels = {
          shortlist: 'Bid shortlisted',
          accept: 'Bid accepted & project allocated!',
          reject: 'Bid rejected',
        };
        toast.success(labels[action] || 'Bid updated');
        setSelectedBid(null);
        setReviewNotes('');
        fetchBids();
      }
    } catch {
      toast.error('Action failed');
    }
  };

  const columns = [
    {
      key: 'opportunity',
      label: 'Opportunity',
      render: (b) => (
        <div>
          <p className="text-text-main font-medium text-sm">{b.opportunityId?.title || '—'}</p>
          <p className="text-text-secondary text-xs">{b.opportunityId?.category}</p>
        </div>
      ),
    },
    {
      key: 'student',
      label: 'Student',
      render: (b) => (
        <div>
          <p className="text-text-main text-sm">{b.studentId?.name}</p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-xs text-text-secondary">{b.studentId?.studentId}</span>
            <span className={getTierBadge(b.studentId?.capabilityTier)}>
              {b.studentId?.capabilityTier}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'amount',
      label: 'Bid / Delivery',
      render: (b) => (
        <div>
          <p className="text-accent-primary font-semibold text-sm">{formatCurrency(b.proposedAmount)}</p>
          <p className="text-text-secondary text-xs">{b.estimatedDelivery} days</p>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      render: (b) => <StatusBadge status={b.status} />,
    },
    {
      key: 'submitted',
      label: 'Submitted',
      render: (b) => <span className="text-xs text-text-secondary">{formatDate(b.createdAt)}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (b) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => { setSelectedBid(b); setReviewNotes(b.reviewNotes || ''); }}
            className="p-1.5 rounded-lg bg-bg-card-secondary text-text-secondary hover:text-accent-primary"
            title="Inspect & Decide"
          >
            <Eye className="w-4 h-4" />
          </button>
          {['pending', 'shortlisted'].includes(b.status) && (
            <>
              {b.status === 'pending' && (
                <button
                  onClick={() => handleAction(b._id, 'shortlist')}
                  className="p-1.5 rounded-lg bg-accent-primary/10 text-accent-primary hover:bg-accent-primary/20"
                  title="Shortlist"
                >
                  <Star className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => handleAction(b._id, 'accept')}
                className="p-1.5 rounded-lg bg-success/10 text-success hover:bg-success/20"
                title="Accept & Allocate"
              >
                <CheckCircle className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleAction(b._id, 'reject')}
                className="p-1.5 rounded-lg bg-danger/10 text-danger hover:bg-danger/20"
                title="Reject"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text-main">Opportunity Bid Desk</h1>
        <p className="text-text-secondary text-sm mt-1">
          Compare student proposals, shortlist candidates, and allocate projects.
        </p>
      </div>

      {/* Pipeline */}
      <div className="card">
        <h2 className="section-title mb-4">Allocation Pipeline</h2>
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {[
            { label: 'Bids Received', key: 'pending', color: 'text-warning' },
            { label: 'Shortlisted', key: 'shortlisted', color: 'text-accent-primary' },
            { label: 'Allocated', key: 'accepted', color: 'text-success' },
            { label: 'Rejected', key: 'rejected', color: 'text-danger' },
          ].map((stage, i) => {
            const count = bids.filter((b) => b.status === stage.key).length;
            return (
              <div key={stage.key} className="flex items-center gap-2 flex-shrink-0">
                <div className="bg-bg-card-secondary border border-border rounded-xl px-5 py-3 text-center min-w-28">
                  <p className={`font-heading text-2xl font-bold ${stage.color}`}>{count}</p>
                  <p className="text-text-secondary text-xs">{stage.label}</p>
                </div>
                {i < 3 && <ChevronRight className="w-4 h-4 text-border flex-shrink-0" />}
              </div>
            );
          })}
        </div>
      </div>

      {/* Status Filter Pills */}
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

      <div className="card">
        <DataTable columns={columns} data={bids} loading={loading} emptyMessage="No bids found." />
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {/* Bid Inspection Modal */}
      {selectedBid && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-bg-card border border-border rounded-2xl p-6 w-full max-w-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="font-heading font-bold text-lg text-text-main">{selectedBid.opportunityId?.title}</h2>
                <p className="text-xs text-text-secondary">
                  Submitted by {selectedBid.studentId?.name} ({selectedBid.studentId?.studentId})
                </p>
              </div>
              <button onClick={() => setSelectedBid(null)} className="text-text-secondary hover:text-text-main">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-3 p-3 bg-bg-card-secondary rounded-xl border border-border text-center">
                <div>
                  <p className="text-xs text-text-secondary">Proposed</p>
                  <p className="text-accent-primary font-bold">{formatCurrency(selectedBid.proposedAmount)}</p>
                </div>
                <div>
                  <p className="text-xs text-text-secondary">Delivery</p>
                  <p className="text-text-main font-bold">{selectedBid.estimatedDelivery} days</p>
                </div>
                <div>
                  <p className="text-xs text-text-secondary">Status</p>
                  <div className="mt-0.5"><StatusBadge status={selectedBid.status} /></div>
                </div>
              </div>

              <div>
                <p className="label">Proposal</p>
                <p className="text-sm text-text-main bg-bg-card-secondary p-3 rounded-xl border border-border whitespace-pre-wrap">
                  {selectedBid.proposal}
                </p>
              </div>

              {selectedBid.additionalNotes && (
                <div>
                  <p className="label">Additional Notes</p>
                  <p className="text-xs text-text-secondary">{selectedBid.additionalNotes}</p>
                </div>
              )}

              <div>
                <label className="label">Coordinator Review Notes</label>
                <textarea
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="Optional feedback for the student..."
                  className="input-field min-h-20 resize-none"
                />
              </div>

              {['pending', 'shortlisted'].includes(selectedBid.status) && (
                <div className="flex gap-2 pt-2">
                  {selectedBid.status === 'pending' && (
                    <button
                      onClick={() => handleAction(selectedBid._id, 'shortlist', reviewNotes)}
                      className="btn-secondary flex-1 justify-center"
                    >
                      <Star className="w-4 h-4" /> Shortlist
                    </button>
                  )}
                  <button
                    onClick={() => handleAction(selectedBid._id, 'accept', reviewNotes)}
                    className="btn-primary flex-1 justify-center"
                  >
                    <CheckCircle className="w-4 h-4" /> Accept &amp; Allocate
                  </button>
                  <button
                    onClick={() => handleAction(selectedBid._id, 'reject', reviewNotes)}
                    className="btn-danger flex-1 justify-center"
                  >
                    <XCircle className="w-4 h-4" /> Reject
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
