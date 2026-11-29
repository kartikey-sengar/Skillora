'use client';

import { useState, useEffect } from 'react';
import { Award, ArrowUpRight } from 'lucide-react';
import { CAPABILITY_TIER_ORDER } from '@/lib/constants';
import { getTierBadge } from '@/lib/utils';
import { DataTable, Pagination } from '@/components/ui/DataTable';
import toast from 'react-hot-toast';

export default function AdminCapabilitiesPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [rules, setRules] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [sRes, setRes] = await Promise.all([
        fetch(`/api/students?accountStatus=active&page=${page}&limit=10`),
        fetch('/api/settings'),
      ]);
      const sData = await sRes.json();
      const setData = await setRes.json();
      setStudents(sData.students || []);
      setTotalPages(sData.totalPages || 1);
      setRules(setData.settings?.capabilityTierRules || null);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { loadData(); }, [page]);

  const changeTier = async (studentId, newTier) => {
    try {
      const res = await fetch(`/api/students/${studentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ capabilityTier: newTier }),
      });
      if (res.ok) {
        toast.success(`Promoted to ${newTier} tier`);
        loadData();
      } else {
        toast.error('Failed to update tier');
      }
    } catch {
      toast.error('Failed to update tier');
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Student',
      render: (s) => (
        <div>
          <p className="text-text-main font-medium">{s.name}</p>
          <p className="text-text-secondary text-xs">{s.studentId} • {s.department}</p>
        </div>
      ),
    },
    {
      key: 'skills',
      label: 'Skills',
      render: (s) => (
        <div className="flex flex-wrap gap-1 max-w-xs">
          {(s.skills || []).slice(0, 3).map((sk) => (
            <span key={sk} className="badge-muted text-[11px]">{sk}</span>
          ))}
        </div>
      ),
    },
    {
      key: 'currentTier',
      label: 'Current Tier',
      render: (s) => <span className={getTierBadge(s.capabilityTier)}>{(s.capabilityTier || 'beginner').toUpperCase()}</span>,
    },
    {
      key: 'assign',
      label: 'Approve Tier',
      render: (s) => (
        <select
          value={s.capabilityTier || 'beginner'}
          onChange={(e) => changeTier(s._id, e.target.value)}
          className="input-field py-1.5 w-36 text-xs capitalize"
        >
          {CAPABILITY_TIER_ORDER.map((t) => (
            <option key={t} value={t} className="capitalize">{t}</option>
          ))}
        </select>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text-main">Capability Tiers</h1>
        <p className="text-text-secondary text-sm mt-1">
          Manage institutional capability tier criteria and approve student tier progressions.
        </p>
      </div>

      {/* Tier Criteria Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {CAPABILITY_TIER_ORDER.map((tier) => {
          const rule = rules?.[tier] || { minTrainings: 0, minEarnings: 0 };
          return (
            <div key={tier} className="card">
              <div className="flex items-center justify-between mb-3">
                <span className={getTierBadge(tier)}>{tier.toUpperCase()}</span>
                <Award className="w-4 h-4 text-accent-primary" />
              </div>
              <div className="space-y-1 text-xs text-text-secondary">
                <p>Min. Trainings: <span className="text-text-main font-semibold">{rule.minTrainings}</span></p>
                <p>Min. Earnings: <span className="text-text-main font-semibold">₹{rule.minEarnings?.toLocaleString()}</span></p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <h2 className="section-title mb-4">Active Students — Tier Assignment</h2>
        <DataTable columns={columns} data={students} loading={loading} emptyMessage="No active students found." />
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>
    </div>
  );
}
