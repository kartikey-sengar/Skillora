'use client';

import { useState, useEffect } from 'react';
import { Search, CheckCircle, XCircle, Ban, Eye, X } from 'lucide-react';
import { formatDate, getTierBadge } from '@/lib/utils';
import { StatusBadge } from '@/components/ui/Badge';
import { DataTable, Pagination } from '@/components/ui/DataTable';
import { DEPARTMENTS, ACADEMIC_YEARS, CAPABILITY_TIER_ORDER } from '@/lib/constants';
import toast from 'react-hot-toast';

export default function AdminStudentsPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({
    search: '',
    department: '',
    academicYear: '',
    capabilityTier: '',
    accountStatus: '',
  });
  const [selected, setSelected] = useState(null);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 10 });
      Object.entries(filters).forEach(([k, v]) => {
        if (v) params.append(k, v);
      });
      const res = await fetch(`/api/students?${params}`);
      const data = await res.json();
      setStudents(data.students || []);
      setTotalPages(data.totalPages || 1);
      setTotal(data.total || 0);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchStudents(); }, [page, filters]);

  const updateStudent = async (id, payload, msg) => {
    try {
      const res = await fetch(`/api/students/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        toast.success(msg);
        fetchStudents();
        if (selected?._id === id) {
          const data = await res.json();
          setSelected(data.user);
        }
      } else {
        toast.error('Update failed');
      }
    } catch {
      toast.error('Update failed');
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Student',
      render: (s) => (
        <div>
          <p className="text-text-main font-medium">{s.name}</p>
          <p className="text-text-secondary text-xs">{s.studentId} • {s.email}</p>
        </div>
      ),
    },
    {
      key: 'department',
      label: 'Department',
      render: (s) => (
        <div>
          <p className="text-text-main text-xs">{s.department}</p>
          <p className="text-text-secondary text-xs">{s.academicYear}</p>
        </div>
      ),
    },
    {
      key: 'capabilityTier',
      label: 'Tier',
      render: (s) => (
        <span className={getTierBadge(s.capabilityTier)}>
          {(s.capabilityTier || 'beginner').toUpperCase()}
        </span>
      ),
    },
    {
      key: 'accountStatus',
      label: 'Status',
      render: (s) => <StatusBadge status={s.accountStatus} />,
    },
    {
      key: 'createdAt',
      label: 'Joined',
      render: (s) => <span className="text-text-secondary text-xs">{formatDate(s.createdAt)}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (s) => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setSelected(s)}
            className="p-1.5 rounded-lg bg-bg-card-secondary text-text-secondary hover:text-accent-primary"
            title="View details"
          >
            <Eye className="w-4 h-4" />
          </button>
          {s.accountStatus === 'pending' && (
            <>
              <button
                onClick={() => updateStudent(s._id, { accountStatus: 'active' }, 'Student approved')}
                className="p-1.5 rounded-lg bg-success/10 text-success hover:bg-success/20"
                title="Approve"
              >
                <CheckCircle className="w-4 h-4" />
              </button>
              <button
                onClick={() => updateStudent(s._id, { accountStatus: 'rejected' }, 'Student rejected')}
                className="p-1.5 rounded-lg bg-danger/10 text-danger hover:bg-danger/20"
                title="Reject"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </>
          )}
          {s.accountStatus === 'active' && (
            <button
              onClick={() => updateStudent(s._id, { accountStatus: 'suspended' }, 'Account suspended')}
              className="p-1.5 rounded-lg bg-danger/10 text-danger hover:bg-danger/20"
              title="Suspend"
            >
              <Ban className="w-4 h-4" />
            </button>
          )}
          {s.accountStatus === 'suspended' && (
            <button
              onClick={() => updateStudent(s._id, { accountStatus: 'active' }, 'Account reactivated')}
              className="p-1.5 rounded-lg bg-success/10 text-success hover:bg-success/20"
              title="Reactivate"
            >
              <CheckCircle className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text-main">Student Management</h1>
        <p className="text-text-secondary text-sm mt-1">
          Approve registrations, inspect student profiles, and manage account statuses. {total} students total.
        </p>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary" />
            <input
              value={filters.search}
              onChange={(e) => { setFilters({ ...filters, search: e.target.value }); setPage(1); }}
              placeholder="Search name, ID, email..."
              className="input-field pl-9"
            />
          </div>
          <select
            value={filters.department}
            onChange={(e) => { setFilters({ ...filters, department: e.target.value }); setPage(1); }}
            className="input-field"
          >
            <option value="">All Departments</option>
            {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select
            value={filters.academicYear}
            onChange={(e) => { setFilters({ ...filters, academicYear: e.target.value }); setPage(1); }}
            className="input-field"
          >
            <option value="">All Years</option>
            {ACADEMIC_YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <select
            value={filters.capabilityTier}
            onChange={(e) => { setFilters({ ...filters, capabilityTier: e.target.value }); setPage(1); }}
            className="input-field"
          >
            <option value="">All Tiers</option>
            {CAPABILITY_TIER_ORDER.map((t) => <option key={t} value={t} className="capitalize">{t}</option>)}
          </select>
          <select
            value={filters.accountStatus}
            onChange={(e) => { setFilters({ ...filters, accountStatus: e.target.value }); setPage(1); }}
            className="input-field"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <DataTable columns={columns} data={students} loading={loading} emptyMessage="No students match your filters." />
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-bg-card border border-border rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 className="font-heading font-bold text-lg text-text-main">{selected.name}</h2>
                <p className="text-xs text-text-secondary">{selected.studentId} • {selected.email}</p>
              </div>
              <button onClick={() => setSelected(null)} className="text-text-secondary hover:text-text-main">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3 p-3 bg-bg-card-secondary rounded-xl border border-border">
                <div>
                  <p className="text-xs text-text-secondary">Department</p>
                  <p className="text-text-main font-medium">{selected.department}</p>
                </div>
                <div>
                  <p className="text-xs text-text-secondary">Academic Year</p>
                  <p className="text-text-main font-medium">{selected.academicYear}</p>
                </div>
                <div>
                  <p className="text-xs text-text-secondary">Account Status</p>
                  <div className="mt-1"><StatusBadge status={selected.accountStatus} /></div>
                </div>
                <div>
                  <p className="text-xs text-text-secondary">Capability Tier</p>
                  <select
                    value={selected.capabilityTier || 'beginner'}
                    onChange={(e) => updateStudent(selected._id, { capabilityTier: e.target.value }, 'Tier updated')}
                    className="input-field py-1 mt-1 text-xs"
                  >
                    {CAPABILITY_TIER_ORDER.map((t) => (
                      <option key={t} value={t} className="capitalize">{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              {selected.bio && (
                <div>
                  <p className="label">Bio</p>
                  <p className="text-text-secondary text-xs">{selected.bio}</p>
                </div>
              )}

              <div>
                <p className="label">Skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {selected.skills?.length > 0 ? (
                    selected.skills.map((sk) => <span key={sk} className="badge-accent">{sk}</span>)
                  ) : (
                    <span className="text-xs text-text-secondary">No skills listed</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
