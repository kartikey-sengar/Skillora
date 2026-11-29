'use client';

import { useState, useEffect } from 'react';
import { BookOpen, Plus, Archive, Edit2, X } from 'lucide-react';
import { StatusBadge } from '@/components/ui/Badge';
import { DataTable, Pagination } from '@/components/ui/DataTable';
import { TRAINING_CATEGORIES, DIFFICULTY_LEVELS, CAPABILITY_TIER_ORDER } from '@/lib/constants';
import toast from 'react-hot-toast';

export default function AdminTrainingPage() {
  const [trainings, setTrainings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: TRAINING_CATEGORIES[0],
    duration: 10,
    difficulty: 'beginner',
    targetTier: 'intermediate',
    status: 'active',
    requiredSkillsText: '',
    modulesText: 'Module 1: Fundamentals\nModule 2: Hands-on Practice\nModule 3: Capstone Assessment',
  });

  const fetchTrainings = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/training?page=${page}&limit=10`);
      const data = await res.json();
      setTrainings(data.trainings || []);
      setTotalPages(data.totalPages || 1);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchTrainings(); }, [page]);

  const openCreate = () => {
    setEditingId(null);
    setForm({
      title: '',
      description: '',
      category: TRAINING_CATEGORIES[0],
      duration: 10,
      difficulty: 'beginner',
      targetTier: 'intermediate',
      status: 'active',
      requiredSkillsText: '',
      modulesText: 'Module 1: Fundamentals\nModule 2: Hands-on Practice\nModule 3: Capstone Assessment',
    });
    setShowModal(true);
  };

  const openEdit = (t) => {
    setEditingId(t._id);
    setForm({
      title: t.title,
      description: t.description,
      category: t.category,
      duration: t.duration,
      difficulty: t.difficulty,
      targetTier: t.targetTier || 'intermediate',
      status: t.status,
      requiredSkillsText: (t.requiredSkills || []).join(', '),
      modulesText: (t.modules || []).map((m) => m.title).join('\n'),
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      description: form.description,
      category: form.category,
      duration: Number(form.duration),
      difficulty: form.difficulty,
      targetTier: form.targetTier,
      status: form.status,
      requiredSkills: form.requiredSkillsText.split(',').map((s) => s.trim()).filter(Boolean),
      modules: form.modulesText
        .split('\n')
        .map((line, i) => ({ title: line.trim(), order: i + 1 }))
        .filter((m) => m.title),
    };

    try {
      const res = await fetch(editingId ? `/api/training/${editingId}` : '/api/training', {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        toast.success(editingId ? 'Training updated' : 'Training created');
        setShowModal(false);
        fetchTrainings();
      } else {
        toast.error('Operation failed');
      }
    } catch {
      toast.error('Operation failed');
    }
  };

  const archiveTraining = async (id) => {
    try {
      const res = await fetch(`/api/training/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Training archived');
        fetchTrainings();
      }
    } catch {
      toast.error('Failed to archive');
    }
  };

  const columns = [
    {
      key: 'title',
      label: 'Training',
      render: (t) => (
        <div>
          <p className="text-text-main font-medium">{t.title}</p>
          <p className="text-text-secondary text-xs">{t.category} • {t.duration}h</p>
        </div>
      ),
    },
    {
      key: 'difficulty',
      label: 'Difficulty',
      render: (t) => <span className="capitalize text-xs text-text-main">{t.difficulty}</span>,
    },
    {
      key: 'modules',
      label: 'Modules',
      render: (t) => <span className="text-xs text-text-secondary">{t.modules?.length || 0} modules</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (t) => <StatusBadge status={t.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (t) => (
        <div className="flex gap-2">
          <button onClick={() => openEdit(t)} className="p-1.5 rounded-lg bg-bg-card-secondary text-text-secondary hover:text-accent-primary">
            <Edit2 className="w-4 h-4" />
          </button>
          {t.status !== 'archived' && (
            <button onClick={() => archiveTraining(t._id)} className="p-1.5 rounded-lg bg-danger/10 text-danger hover:bg-danger/20">
              <Archive className="w-4 h-4" />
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
          <h1 className="font-heading text-2xl font-bold text-text-main">Training Management</h1>
          <p className="text-text-secondary text-sm mt-1">Create and manage structured skill development programmes.</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="w-4 h-4" /> Create Training
        </button>
      </div>

      <div className="card">
        <DataTable columns={columns} data={trainings} loading={loading} emptyMessage="No trainings created yet." />
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-bg-card border border-border rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading font-bold text-lg text-text-main">
                {editingId ? 'Edit Training' : 'Create Training'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-text-secondary hover:text-text-main">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Title</label>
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
                    {TRAINING_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Duration (hours)</label>
                  <input type="number" min={1} value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} className="input-field" required />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="label">Difficulty</label>
                  <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })} className="input-field capitalize">
                    {DIFFICULTY_LEVELS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Target Tier</label>
                  <select value={form.targetTier} onChange={(e) => setForm({ ...form, targetTier: e.target.value })} className="input-field capitalize">
                    {CAPABILITY_TIER_ORDER.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field">
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Required Skills (comma-separated)</label>
                <input value={form.requiredSkillsText} onChange={(e) => setForm({ ...form, requiredSkillsText: e.target.value })} placeholder="React, JavaScript, CSS" className="input-field" />
              </div>
              <div>
                <label className="label">Modules (one per line)</label>
                <textarea value={form.modulesText} onChange={(e) => setForm({ ...form, modulesText: e.target.value })} className="input-field min-h-24 resize-none" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
                <button type="submit" className="btn-primary flex-1 justify-center">{editingId ? 'Save Changes' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
