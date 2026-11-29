'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit2, XCircle, X } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { StatusBadge } from '@/components/ui/Badge';
import { DataTable, Pagination } from '@/components/ui/DataTable';
import { OPPORTUNITY_CATEGORIES, CAPABILITY_TIER_ORDER } from '@/lib/constants';
import toast from 'react-hot-toast';

export default function AdminOpportunitiesPage() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: OPPORTUNITY_CATEGORIES[0],
    minimumTier: 'beginner',
    budgetMin: 5000,
    budgetMax: 15000,
    deadline: '',
    expectedDelivery: 14,
    estimatedHours: 20,
    availablePositions: 1,
    clientName: '',
    status: 'open',
    skillsText: '',
  });

  const fetchOpps = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/opportunities?page=${page}&limit=10`);
      const data = await res.json();
      setOpportunities(data.opportunities || []);
      setTotalPages(data.totalPages || 1);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchOpps(); }, [page]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      title: '',
      description: '',
      category: OPPORTUNITY_CATEGORIES[0],
      minimumTier: 'beginner',
      budgetMin: 5000,
      budgetMax: 15000,
      deadline: '',
      expectedDelivery: 14,
      estimatedHours: 20,
      availablePositions: 1,
      clientName: '',
      status: 'open',
      skillsText: '',
    });
    setShowModal(true);
  };

  const openEdit = (o) => {
    setEditingId(o._id);
    setForm({
      title: o.title,
      description: o.description,
      category: o.category,
      minimumTier: o.minimumTier || 'beginner',
      budgetMin: o.budget?.min || 0,
      budgetMax: o.budget?.max || 0,
      deadline: o.deadline ? new Date(o.deadline).toISOString().split('T')[0] : '',
      expectedDelivery: o.expectedDelivery || 14,
      estimatedHours: o.estimatedHours || 20,
      availablePositions: o.availablePositions || 1,
      clientName: o.clientName || '',
      status: o.status,
      skillsText: (o.requiredSkills || []).join(', '),
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      description: form.description,
      category: form.category,
      minimumTier: form.minimumTier,
      budget: { min: Number(form.budgetMin), max: Number(form.budgetMax), currency: 'INR' },
      deadline: new Date(form.deadline),
      expectedDelivery: Number(form.expectedDelivery),
      estimatedHours: Number(form.estimatedHours),
      availablePositions: Number(form.availablePositions),
      clientName: form.clientName,
      status: form.status,
      requiredSkills: form.skillsText.split(',').map((s) => s.trim()).filter(Boolean),
    };

    try {
      const res = await fetch(editingId ? `/api/opportunities/${editingId}` : '/api/opportunities', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        toast.success(editingId ? 'Opportunity updated' : 'Opportunity published');
        setShowModal(false);
        fetchOpps();
      } else {
        toast.error('Failed to save opportunity');
      }
    } catch {
      toast.error('Failed to save opportunity');
    }
  };

  const closeOpp = async (id) => {
    try {
      const res = await fetch(`/api/opportunities/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Opportunity closed');
        fetchOpps();
      }
    } catch {
      toast.error('Failed to close opportunity');
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Opportunity',
      render: (o) => (
        <div>
          <p className="text-text-main font-medium">{o.title}</p>
          <p className="text-text-secondary text-xs">{o.category} • {o.clientName || 'External Client'}</p>
        </div>
      ),
    },
    {
      key: 'budget',
      label: 'Budget',
      render: (o) => (
        <span className="text-accent-primary font-semibold text-xs">
          ₹{o.budget?.min?.toLocaleString()} – ₹{o.budget?.max?.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'positions',
      label: 'Positions',
      render: (o) => <span className="text-xs text-text-main">{o.filledPositions || 0} / {o.availablePositions}</span>,
    },
    {
      key: 'deadline',
      label: 'Deadline',
      render: (o) => <span className="text-xs text-text-secondary">{formatDate(o.deadline)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (o) => <StatusBadge status={o.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (o) => (
        <div className="flex gap-2">
          <button onClick={() => openEdit(o)} className="p-1.5 rounded-lg bg-bg-card-secondary text-text-secondary hover:text-accent-primary">
            <Edit2 className="w-4 h-4" />
          </button>
          {o.status === 'open' && (
            <button onClick={() => closeOpp(o._id)} className="p-1.5 rounded-lg bg-danger/10 text-danger hover:bg-danger/20" title="Close">
              <XCircle className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-main">Opportunities</h1>
          <p className="text-text-secondary text-sm mt-1">Create and manage external client opportunities for student bidding.</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="w-4 h-4" /> Create Opportunity
        </button>
      </div>

      <div className="card">
        <DataTable columns={columns} data={opportunities} loading={loading} emptyMessage="No opportunities created yet." />
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-bg-card border border-border rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading font-bold text-lg text-text-main">
                {editingId ? 'Edit Opportunity' : 'Create Opportunity'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-text-secondary hover:text-text-main">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Project Title</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" required />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field min-h-20 resize-none" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Category</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field">
                    {OPPORTUNITY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Minimum Tier</label>
                  <select value={form.minimumTier} onChange={(e) => setForm({ ...form, minimumTier: e.target.value })} className="input-field capitalize">
                    {CAPABILITY_TIER_ORDER.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Min Budget (₹)</label>
                  <input type="number" min={0} value={form.budgetMin} onChange={(e) => setForm({ ...form, budgetMin: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="label">Max Budget (₹)</label>
                  <input type="number" min={0} value={form.budgetMax} onChange={(e) => setForm({ ...form, budgetMax: e.target.value })} className="input-field" required />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="label">Deadline</label>
                  <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className="input-field" required />
                </div>
                <div>
                  <label className="label">Est. Hours</label>
                  <input type="number" min={1} value={form.estimatedHours} onChange={(e) => setForm({ ...form, estimatedHours: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="label">Positions</label>
                  <input type="number" min={1} value={form.availablePositions} onChange={(e) => setForm({ ...form, availablePositions: e.target.value })} className="input-field" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Client Name</label>
                  <input value={form.clientName} onChange={(e) => setForm({ ...form, clientName: e.target.value })} placeholder="Acme Corp" className="input-field" />
                </div>
                <div>
                  <label className="label">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field">
                    <option value="open">Open</option>
                    <option value="draft">Draft</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Required Skills (comma-separated)</label>
                <input value={form.skillsText} onChange={(e) => setForm({ ...form, skillsText: e.target.value })} placeholder="Next.js, Tailwind CSS, MongoDB" className="input-field" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
                <button type="submit" className="btn-primary flex-1 justify-center">{editingId ? 'Save Changes' : 'Publish'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
