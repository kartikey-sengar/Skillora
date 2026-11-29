'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Search, Filter, ChevronRight, Clock, Award, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { formatDate, formatCurrency } from '@/lib/utils';
import { StatusBadge } from '@/components/ui/Badge';
import { Pagination } from '@/components/ui/DataTable';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { OPPORTUNITY_CATEGORIES } from '@/lib/constants';
import toast from 'react-hot-toast';

export default function StudentOpportunitiesPage() {
  const { data: session } = useSession();
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({ search: '', category: '', sortBy: 'newest' });
  const [bidding, setBidding] = useState(null);
  const [bidForm, setBidForm] = useState({ proposedAmount: '', proposal: '', estimatedDelivery: '', additionalNotes: '' });

  const fetchOpportunities = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page, limit: 9,
        search: filters.search,
        category: filters.category,
        sortBy: filters.sortBy,
      });
      const res = await fetch(`/api/opportunities?${params}`);
      const data = await res.json();
      setOpportunities(data.opportunities || []);
      setTotalPages(data.totalPages || 1);
      setTotal(data.total || 0);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchOpportunities(); }, [page, filters]);

  const submitBid = async (e) => {
    e.preventDefault();
    if (!bidding) return;
    try {
      const res = await fetch('/api/bids', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          opportunityId: bidding._id,
          proposedAmount: parseFloat(bidForm.proposedAmount),
          proposal: bidForm.proposal,
          estimatedDelivery: parseInt(bidForm.estimatedDelivery),
          additionalNotes: bidForm.additionalNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error);
      } else {
        toast.success('Bid submitted successfully!');
        setBidding(null);
        setBidForm({ proposedAmount: '', proposal: '', estimatedDelivery: '', additionalNotes: '' });
      }
    } catch {
      toast.error('Failed to submit bid');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text-main">Opportunity Marketplace</h1>
        <p className="text-text-secondary text-sm mt-1">Browse and bid on projects matching your skill level. {total} opportunities found.</p>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
            <input
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              placeholder="Search opportunities..."
              className="input-field pl-9"
            />
          </div>
          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="input-field w-auto"
          >
            <option value="">All Categories</option>
            {OPPORTUNITY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select
            value={filters.sortBy}
            onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
            className="input-field w-auto"
          >
            <option value="newest">Newest First</option>
            <option value="deadline">By Deadline</option>
            <option value="budget">By Budget</option>
          </select>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map((i) => <CardSkeleton key={i} />)}
        </div>
      ) : opportunities.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {opportunities.map((opp) => (
            <div key={opp._id} className="card hover:border-accent-primary/30 transition-all duration-200 flex flex-col">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-heading font-semibold text-text-main text-sm leading-tight">{opp.title}</h3>
                  <p className="text-xs text-text-secondary mt-0.5">{opp.category}</p>
                </div>
                <StatusBadge status={opp.status} />
              </div>

              <p className="text-text-secondary text-xs leading-relaxed mb-3 flex-1">
                {opp.description?.slice(0, 120)}...
              </p>

              <div className="space-y-2 mb-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-secondary">Budget</span>
                  <span className="text-accent-primary font-semibold">
                    ₹{opp.budget?.min?.toLocaleString()} – ₹{opp.budget?.max?.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-secondary">Deadline</span>
                  <span className="text-text-main">{formatDate(opp.deadline)}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text-secondary">Min. Tier</span>
                  <span className="capitalize text-text-main">{opp.minimumTier}</span>
                </div>
              </div>

              {opp.requiredSkills?.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-4">
                  {opp.requiredSkills.slice(0, 3).map((s) => (
                    <span key={s} className="badge-muted text-xs">{s}</span>
                  ))}
                  {opp.requiredSkills.length > 3 && (
                    <span className="badge-muted text-xs">+{opp.requiredSkills.length - 3}</span>
                  )}
                </div>
              )}

              <button
                onClick={() => { setBidding(opp); }}
                className="btn-primary w-full justify-center text-xs py-2"
              >
                Submit Bid
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="card text-center py-16">
          <div className="w-16 h-16 rounded-full bg-bg-card-secondary flex items-center justify-center mx-auto mb-4">
            <Award className="w-8 h-8 text-text-secondary opacity-50" />
          </div>
          <p className="text-text-secondary">No opportunities found matching your criteria.</p>
          <p className="text-text-secondary/60 text-sm mt-1">Try adjusting your filters or check back later.</p>
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {/* Bid Modal */}
      {bidding && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-bg-card border border-border rounded-2xl p-6 w-full max-w-lg shadow-2xl">
            <div className="flex items-start justify-between mb-5">
              <div>
                <h2 className="font-heading font-bold text-text-main">Submit Bid</h2>
                <p className="text-text-secondary text-sm mt-0.5">{bidding.title}</p>
              </div>
              <button onClick={() => setBidding(null)} className="text-text-secondary hover:text-text-main text-xl">×</button>
            </div>

            <form onSubmit={submitBid} className="space-y-4">
              <div>
                <label className="label">Proposed Amount (₹)</label>
                <input
                  value={bidForm.proposedAmount}
                  onChange={(e) => setBidForm({ ...bidForm, proposedAmount: e.target.value })}
                  type="number"
                  min={bidding.budget?.min}
                  max={bidding.budget?.max}
                  placeholder={`₹${bidding.budget?.min} – ₹${bidding.budget?.max}`}
                  className="input-field"
                  required
                />
                <p className="text-xs text-text-secondary mt-1">Budget range: ₹{bidding.budget?.min?.toLocaleString()} – ₹{bidding.budget?.max?.toLocaleString()}</p>
              </div>

              <div>
                <label className="label">Your Proposal</label>
                <textarea
                  value={bidForm.proposal}
                  onChange={(e) => setBidForm({ ...bidForm, proposal: e.target.value })}
                  placeholder="Describe how you plan to deliver this project, your approach, and relevant experience..."
                  className="input-field min-h-28 resize-none"
                  required
                />
              </div>

              <div>
                <label className="label">Estimated Delivery (days)</label>
                <input
                  value={bidForm.estimatedDelivery}
                  onChange={(e) => setBidForm({ ...bidForm, estimatedDelivery: e.target.value })}
                  type="number"
                  min={1}
                  placeholder="e.g., 14"
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="label">Additional Notes (optional)</label>
                <textarea
                  value={bidForm.additionalNotes}
                  onChange={(e) => setBidForm({ ...bidForm, additionalNotes: e.target.value })}
                  placeholder="Any questions or additional information..."
                  className="input-field min-h-16 resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setBidding(null)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1 justify-center">Submit Bid</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
