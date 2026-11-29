'use client';

import { useState, useEffect } from 'react';
import { CheckCircle, RotateCcw, XCircle, ExternalLink, Eye, X } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { StatusBadge } from '@/components/ui/Badge';
import { DataTable, Pagination } from '@/components/ui/DataTable';
import toast from 'react-hot-toast';

export default function AdminProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState('');

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      if (statusFilter) params.append('status', statusFilter);
      const res = await fetch(`/api/projects?${params}`);
      const data = await res.json();
      setProjects(data.projects || []);
      setTotalPages(data.totalPages || 1);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchProjects(); }, [page, statusFilter]);

  const handleAction = async (id, action) => {
    try {
      const payload =
        action === 'cancel'
          ? { action, cancellationReason: notes || 'Cancelled by coordinator' }
          : { action, reviewNotes: notes };

      const res = await fetch(`/api/projects/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        toast.success(`Project updated (${action})`);
        setSelected(null);
        setNotes('');
        fetchProjects();
      } else {
        toast.error('Failed to update project');
      }
    } catch {
      toast.error('Failed to update project');
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Project',
      render: (p) => (
        <div>
          <p className="text-text-main font-medium">{p.title}</p>
          <p className="text-text-secondary text-xs">{p.opportunityId?.category}</p>
        </div>
      ),
    },
    {
      key: 'student',
      label: 'Student',
      render: (p) => (
        <div>
          <p className="text-text-main text-sm">{p.studentId?.name}</p>
          <p className="text-text-secondary text-xs">{p.studentId?.studentId}</p>
        </div>
      ),
    },
    {
      key: 'amount',
      label: 'Agreed Amount',
      render: (p) => <span className="text-accent-primary font-semibold">{formatCurrency(p.agreedAmount)}</span>,
    },
    {
      key: 'deadline',
      label: 'Deadline',
      render: (p) => <span className="text-xs text-text-secondary">{formatDate(p.deadline)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (p) => <StatusBadge status={p.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (p) => (
        <button
          onClick={() => { setSelected(p); setNotes(p.reviewNotes || ''); }}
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
        <h1 className="font-heading text-2xl font-bold text-text-main">Project Allocation &amp; Review</h1>
        <p className="text-text-secondary text-sm mt-1">Monitor allocated projects, review deliverables, and approve completion.</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {['', 'allocated', 'in-progress', 'submitted-for-review', 'completed', 'cancelled'].map((s) => (
          <button
            key={s}
            onClick={() => { setStatusFilter(s); setPage(1); }}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              statusFilter === s
                ? 'bg-accent-primary text-bg-main'
                : 'bg-bg-card-secondary border border-border text-text-secondary hover:border-accent-primary/40'
            }`}
          >
            {s ? s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, ' ') : 'All Projects'}
          </button>
        ))}
      </div>

      <div className="card">
        <DataTable columns={columns} data={projects} loading={loading} emptyMessage="No allocated projects found." />
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {selected && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-bg-card border border-border rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="font-heading font-bold text-lg text-text-main">{selected.title}</h2>
                <p className="text-xs text-text-secondary">{selected.studentId?.name} • {formatCurrency(selected.agreedAmount)}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-text-secondary hover:text-text-main">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-bg-card-secondary rounded-xl border border-border">
                <span className="text-xs text-text-secondary">Current Status</span>
                <StatusBadge status={selected.status} />
              </div>

              {selected.completionDetails?.description && (
                <div>
                  <p className="label">Student Completion Notes</p>
                  <p className="text-sm text-text-main bg-bg-card-secondary p-3 rounded-xl border border-border">
                    {selected.completionDetails.description}
                  </p>
                </div>
              )}

              {selected.completionDetails?.deliverableLinks?.length > 0 && (
                <div>
                  <p className="label">Deliverable Links</p>
                  <div className="space-y-1.5">
                    {selected.completionDetails.deliverableLinks.map((link, i) => (
                      <a
                        key={i}
                        href={link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-xs text-accent-primary hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> {link}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {['allocated', 'in-progress', 'submitted-for-review'].includes(selected.status) && (
                <>
                  <div>
                    <label className="label">Review / Cancellation Notes</label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Add feedback, revision instructions, or cancellation reason..."
                      className="input-field min-h-20 resize-none"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button onClick={() => handleAction(selected._id, 'complete')} className="btn-primary flex-1 justify-center">
                      <CheckCircle className="w-4 h-4" /> Approve Completion
                    </button>
                    <button onClick={() => handleAction(selected._id, 'revision')} className="btn-secondary flex-1 justify-center">
                      <RotateCcw className="w-4 h-4" /> Request Revision
                    </button>
                    <button onClick={() => handleAction(selected._id, 'cancel')} className="btn-danger justify-center">
                      <XCircle className="w-4 h-4" /> Cancel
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
