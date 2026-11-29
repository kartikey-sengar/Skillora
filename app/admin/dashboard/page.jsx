'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users, UserCheck, DollarSign, Briefcase, Target, FolderOpen,
  ArrowRight, CheckCircle, XCircle, Clock, ShieldAlert
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Cell
} from 'recharts';
import { formatCurrency, formatDate } from '@/lib/utils';
import { StatusBadge } from '@/components/ui/Badge';
import { StatCardSkeleton, Skeleton } from '@/components/ui/Skeleton';
import toast from 'react-hot-toast';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      const res = await fetch('/api/dashboard');
      const json = await res.json();
      setData(json);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchDashboard(); }, []);

  const handleApproveStudent = async (id, status) => {
    try {
      const res = await fetch(`/api/students/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountStatus: status }),
      });
      if (res.ok) {
        toast.success(`Student ${status === 'active' ? 'approved' : 'rejected'}`);
        fetchDashboard();
      }
    } catch {
      toast.error('Failed to update student status');
    }
  };

  const s = data?.stats || {};
  const earningsChart = (data?.monthlyEarnings || []).map((m) => ({
    month: MONTHS[m._id.month - 1],
    total: m.total,
  }));

  const tierChart = (data?.tierDist || []).map((t) => ({
    tier: (t._id || 'beginner').charAt(0).toUpperCase() + (t._id || 'beginner').slice(1),
    count: t.count,
  }));

  const tierColors = ['#91A49A', '#F5BE55', '#00E59B', '#B8F36B'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-main">Institutional Command Centre</h1>
          <p className="text-text-secondary text-sm mt-1">
            Monitor student progression, opportunity allocations, verified earnings, and academic safeguards.
          </p>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/opportunities" className="btn-primary text-xs">
            + New Opportunity
          </Link>
          <Link href="/admin/reports" className="btn-secondary text-xs">
            Export Reports
          </Link>
        </div>
      </div>

      {/* 6 KPI Cards */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => <StatCardSkeleton key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: 'Total Students', value: s.totalStudents || 0, icon: Users, color: 'text-text-main' },
            { label: 'Active Students', value: s.activeStudents || 0, icon: UserCheck, color: 'text-success' },
            { label: 'Verified Earnings', value: formatCurrency(s.totalVerifiedEarnings || 0), icon: DollarSign, color: 'text-accent-primary' },
            { label: 'Open Opportunities', value: s.openOpportunities || 0, icon: Briefcase, color: 'text-accent-secondary' },
            { label: 'Pending Bids', value: s.pendingBids || 0, icon: Target, color: 'text-warning' },
            { label: 'Active Projects', value: s.activeProjects || 0, icon: FolderOpen, color: 'text-accent-primary' },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="card">
                <Icon className={`w-5 h-5 mb-2 ${stat.color}`} />
                <p className={`font-heading text-2xl font-bold ${stat.color} truncate`}>{stat.value}</p>
                <p className="text-xs text-text-secondary mt-0.5">{stat.label}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="section-title">Monthly Verified Earnings</h2>
              <p className="text-xs text-text-secondary">Institutional verified payout volume</p>
            </div>
            <Link href="/admin/analytics" className="text-xs text-accent-primary hover:text-accent-secondary flex items-center gap-1">
              Full analytics <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {loading ? (
            <Skeleton className="h-52 w-full rounded-lg" />
          ) : earningsChart.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={earningsChart}>
                <defs>
                  <linearGradient id="adminEarningsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00E59B" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#00E59B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#24362D" />
                <XAxis dataKey="month" stroke="#91A49A" tick={{ fill: '#91A49A', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#91A49A" tick={{ fill: '#91A49A', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`} />
                <Tooltip formatter={(val) => formatCurrency(val)} />
                <Area type="monotone" dataKey="total" stroke="#00E59B" strokeWidth={2} fill="url(#adminEarningsGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-text-secondary text-sm">
              No verified earnings data yet
            </div>
          )}
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Capability Distribution</h2>
            <Link href="/admin/capabilities" className="text-xs text-accent-primary hover:text-accent-secondary">Manage</Link>
          </div>
          {loading ? (
            <Skeleton className="h-52 w-full rounded-lg" />
          ) : tierChart.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={tierChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="#24362D" />
                <XAxis dataKey="tier" stroke="#91A49A" tick={{ fill: '#91A49A', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#91A49A" tick={{ fill: '#91A49A', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {tierChart.map((_, index) => (
                    <Cell key={index} fill={tierColors[index % tierColors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-text-secondary text-sm">
              No active student data
            </div>
          )}
        </div>
      </div>

      {/* Operational Queues */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Pending Student Approvals */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Pending Student Approvals ({s.pendingApprovals || 0})</h2>
            <Link href="/admin/students" className="text-xs text-accent-primary hover:text-accent-secondary flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {data?.pendingStudents?.length > 0 ? (
            <div className="space-y-3">
              {data.pendingStudents.map((st) => (
                <div key={st._id} className="p-3 bg-bg-card-secondary rounded-xl border border-border flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-text-main truncate">{st.name}</p>
                    <p className="text-xs text-text-secondary">{st.studentId} • {st.department}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => handleApproveStudent(st._id, 'active')}
                      className="p-1.5 rounded-lg bg-success/10 text-success hover:bg-success/20 transition-colors"
                      title="Approve"
                    >
                      <CheckCircle className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleApproveStudent(st._id, 'rejected')}
                      className="p-1.5 rounded-lg bg-danger/10 text-danger hover:bg-danger/20 transition-colors"
                      title="Reject"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-text-secondary text-sm">
              No pending student approvals.
            </div>
          )}
        </div>

        {/* Pending Bid Reviews */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Pending Bid Reviews ({s.pendingBids || 0})</h2>
            <Link href="/admin/bids" className="text-xs text-accent-primary hover:text-accent-secondary flex items-center gap-1">
              Open Bid Desk <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {data?.pendingBidList?.length > 0 ? (
            <div className="space-y-3">
              {data.pendingBidList.map((bid) => (
                <Link
                  key={bid._id}
                  href="/admin/bids"
                  className="p-3 bg-bg-card-secondary rounded-xl border border-border hover:border-accent-primary/30 flex items-center justify-between gap-3 transition-all"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-text-main truncate">{bid.opportunityId?.title || 'Opportunity'}</p>
                    <p className="text-xs text-text-secondary">{bid.studentId?.name} ({bid.studentId?.studentId})</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-semibold text-accent-primary">{formatCurrency(bid.proposedAmount)}</p>
                    <StatusBadge status={bid.status} />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-text-secondary text-sm">
              No pending bids to review.
            </div>
          )}
        </div>
      </div>

      {/* Quick Action Bar */}
      {(s.pendingEarnings || 0) > 0 && (
        <div className="p-4 rounded-xl bg-warning/10 border border-warning/20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-warning" />
            <p className="text-sm text-text-main">
              There are <span className="font-bold text-warning">{s.pendingEarnings}</span> earning submission(s) awaiting verification.
            </p>
          </div>
          <Link href="/admin/earnings" className="btn-primary text-xs">
            Verify Now
          </Link>
        </div>
      )}
    </div>
  );
}
