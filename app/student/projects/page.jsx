'use client';

import { useState, useEffect } from 'react';
import { FolderOpen, ExternalLink } from 'lucide-react';
import { formatDate, formatCurrency } from '@/lib/utils';
import { StatusBadge } from '@/components/ui/Badge';
import { DataTable, Pagination } from '@/components/ui/DataTable';
import { CardSkeleton } from '@/components/ui/Skeleton';
import toast from 'react-hot-toast';

export default function StudentProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [submitting, setSubmitting] = useState(null);
  const [submitForm, setSubmitForm] = useState({ description: '', deliverableLinks: [''] });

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

  const updateProject = async (projectId, action, extra = {}) => {
    try {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...extra }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error);
      } else {
        toast.success(action === 'start' ? 'Project marked as in progress' : 'Project submitted for review');
        fetchProjects();
        setSubmitting(null);
      }
    } catch {
      toast.error('Failed to update project');
    }
  };

  const submitForReview = (e) => {
    e.preventDefault();
    if (!submitting) return;
    const links = submitForm.deliverableLinks.filter((l) => l.trim());
    updateProject(submitting._id, 'submit', {
      description: submitForm.description,
      deliverableLinks: links,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text-main">My Projects</h1>
        <p className="text-text-secondary text-sm mt-1">Track your allocated and completed projects.</p>
      </div>

      {/* Filter */}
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
            {s ? s.charAt(0).toUpperCase() + s.slice(1).replace(/-/g, ' ') : 'All'}
          </button>
        ))}
      </div>

      {/* Projects */}
      {loading ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {[1,2,3].map((i) => <CardSkeleton key={i} />)}
        </div>
      ) : projects.length > 0 ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {projects.map((project) => (
            <div key={project._id} className="card flex flex-col">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-heading font-semibold text-text-main text-sm">{project.title}</h3>
                  <p className="text-xs text-text-secondary mt-0.5">{project.opportunityId?.category}</p>
                </div>
                <StatusBadge status={project.status} />
              </div>

              <div className="space-y-2 mb-4 flex-1">
                <div className="flex justify-between text-xs">
                  <span className="text-text-secondary">Agreed Amount</span>
                  <span className="text-accent-primary font-semibold">{formatCurrency(project.agreedAmount)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-text-secondary">Deadline</span>
                  <span className="text-text-main">{formatDate(project.deadline)}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-text-secondary">Allocated</span>
                  <span className="text-text-main">{formatDate(project.allocatedAt)}</span>
                </div>
                {project.completedAt && (
                  <div className="flex justify-between text-xs">
                    <span className="text-text-secondary">Completed</span>
                    <span className="text-success">{formatDate(project.completedAt)}</span>
                  </div>
                )}
              </div>

              {project.reviewNotes && (
                <div className="p-2.5 bg-bg-muted rounded-lg mb-3">
                  <p className="text-xs text-text-secondary italic">"{project.reviewNotes}"</p>
                </div>
              )}

              <div className="flex gap-2">
                {project.status === 'allocated' && (
                  <button
                    onClick={() => updateProject(project._id, 'start')}
                    className="btn-secondary text-xs flex-1 justify-center"
                  >
                    Start Working
                  </button>
                )}
                {project.status === 'in-progress' && (
                  <button
                    onClick={() => { setSubmitting(project); setSubmitForm({ description: '', deliverableLinks: [''] }); }}
                    className="btn-primary text-xs flex-1 justify-center"
                  >
                    Submit for Review
                  </button>
                )}
                {project.completionDetails?.deliverableLinks?.length > 0 && (
                  <a
                    href={project.completionDetails.deliverableLinks[0]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary text-xs px-3 flex items-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3" /> Links
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card text-center py-16">
          <FolderOpen className="w-12 h-12 mx-auto mb-3 text-text-secondary opacity-30" />
          <p className="text-text-secondary">No projects found.</p>
          <p className="text-text-secondary/60 text-sm mt-1">Win a bid to get your first project allocated!</p>
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {/* Submit Review Modal */}
      {submitting && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-bg-card border border-border rounded-2xl p-6 w-full max-w-lg">
            <div className="flex items-start justify-between mb-5">
              <div>
                <h2 className="font-heading font-bold text-text-main">Submit for Review</h2>
                <p className="text-text-secondary text-sm mt-0.5">{submitting.title}</p>
              </div>
              <button onClick={() => setSubmitting(null)} className="text-text-secondary hover:text-text-main text-xl">×</button>
            </div>

            <form onSubmit={submitForReview} className="space-y-4">
              <div>
                <label className="label">Completion Description</label>
                <textarea
                  value={submitForm.description}
                  onChange={(e) => setSubmitForm({ ...submitForm, description: e.target.value })}
                  placeholder="Describe what you delivered, how you completed it..."
                  className="input-field min-h-28 resize-none"
                  required
                />
              </div>
              <div>
                <label className="label">Deliverable Links</label>
                {submitForm.deliverableLinks.map((link, i) => (
                  <div key={i} className="flex gap-2 mb-2">
                    <input
                      value={link}
                      onChange={(e) => {
                        const links = [...submitForm.deliverableLinks];
                        links[i] = e.target.value;
                        setSubmitForm({ ...submitForm, deliverableLinks: links });
                      }}
                      placeholder="https://github.com/..."
                      className="input-field flex-1"
                    />
                    {i > 0 && (
                      <button
                        type="button"
                        onClick={() => setSubmitForm({
                          ...submitForm,
                          deliverableLinks: submitForm.deliverableLinks.filter((_, j) => j !== i)
                        })}
                        className="text-danger text-sm px-2"
                      >×</button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setSubmitForm({ ...submitForm, deliverableLinks: [...submitForm.deliverableLinks, ''] })}
                  className="text-xs text-accent-primary hover:text-accent-secondary"
                >
                  + Add another link
                </button>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setSubmitting(null)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1 justify-center">Submit</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
