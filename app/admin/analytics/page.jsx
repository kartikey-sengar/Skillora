'use client';

import { useState, useEffect } from 'react';
import {
  TrendingUp, Users, DollarSign, Target, Briefcase, Award
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { formatCurrency } from '@/lib/utils';
import { Skeleton } from '@/components/ui/Skeleton';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const COLORS = ['#00E59B', '#B8F36B', '#F5BE55', '#91A49A', '#F16F78'];

export default function AdminAnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('6months');

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics?period=${period}`);
      const json = await res.json();
      setData(json);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { fetchAnalytics(); }, [period]);

  const ov = data?.overview || {};
  const earningsData = (data?.monthlyEarnings || []).map((m) => ({
    month: MONTHS[m._id.month - 1],
    total: m.total,
    count: m.count,
  }));

  const tierData = (data?.tierDistribution || []).map((t) => ({
    name: (t._id || 'beginner').toUpperCase(),
    value: t.count,
  }));

  const deptData = (data?.departmentStats || []).map((d) => ({
    department: (d._id || 'Other').split(' ')[0],
    count: d.count,
  }));

  const trainingData = (data?.trainingStats || []).map((t) => ({
    status: (t._id || 'not-started').replace(/-/g, ' '),
    count: t.count,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-main">Programme Analytics</h1>
          <p className="text-text-secondary text-sm mt-1">
            Real-time institutional outcomes, participation, and verified earnings intelligence.
          </p>
        </div>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="input-field w-auto"
        >
          <option value="3months">Last 3 Months</option>
          <option value="6months">Last 6 Months</option>
          <option value="1year">Last 12 Months</option>
        </select>
      </div>

      {/* Overview KPIs */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card">
            <DollarSign className="w-5 h-5 text-accent-primary mb-2" />
            <p className="font-heading text-2xl font-bold text-accent-primary">{formatCurrency(ov.totalVerifiedEarnings || 0)}</p>
            <p className="text-xs text-text-secondary">Total Verified Earnings</p>
            <p className="text-[11px] text-text-secondary/70 mt-1">Avg {formatCurrency(ov.averageEarningsPerStudent || 0)} / active student</p>
          </div>
          <div className="card">
            <Users className="w-5 h-5 text-success mb-2" />
            <p className="font-heading text-2xl font-bold text-text-main">{ov.activeStudents || 0} / {ov.totalStudents || 0}</p>
            <p className="text-xs text-text-secondary">Active / Total Students</p>
          </div>
          <div className="card">
            <Target className="w-5 h-5 text-warning mb-2" />
            <p className="font-heading text-2xl font-bold text-text-main">{ov.bidSuccessRate || 0}%</p>
            <p className="text-xs text-text-secondary">Bid Success Rate</p>
            <p className="text-[11px] text-text-secondary/70 mt-1">{ov.acceptedBids || 0} of {ov.totalBids || 0} bids accepted</p>
          </div>
          <div className="card">
            <Briefcase className="w-5 h-5 text-accent-secondary mb-2" />
            <p className="font-heading text-2xl font-bold text-text-main">{ov.completedProjects || 0} / {ov.totalProjects || 0}</p>
            <p className="text-xs text-text-secondary">Completed / Allocated Projects</p>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="section-title mb-4">Verified Earnings Trend</h2>
          {earningsData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={earningsData}>
                <defs>
                  <linearGradient id="analyticsEarn" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00E59B" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00E59B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#24362D" />
                <XAxis dataKey="month" stroke="#91A49A" tick={{ fill: '#91A49A', fontSize: 11 }} />
                <YAxis stroke="#91A49A" tick={{ fill: '#91A49A', fontSize: 11 }} />
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Area type="monotone" dataKey="total" stroke="#00E59B" strokeWidth={2} fill="url(#analyticsEarn)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-60 flex items-center justify-center text-text-secondary text-sm">No earnings data in period</div>
          )}
        </div>

        <div className="card">
          <h2 className="section-title mb-4">Capability Tier Distribution</h2>
          {tierData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={tierData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {tierData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-60 flex items-center justify-center text-text-secondary text-sm">No student tier data</div>
          )}
        </div>

        <div className="card">
          <h2 className="section-title mb-4">Active Students by Department</h2>
          {deptData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={deptData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#24362D" />
                <XAxis dataKey="department" stroke="#91A49A" tick={{ fill: '#91A49A', fontSize: 11 }} />
                <YAxis stroke="#91A49A" tick={{ fill: '#91A49A', fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#00E59B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-60 flex items-center justify-center text-text-secondary text-sm">No department data</div>
          )}
        </div>

        <div className="card">
          <h2 className="section-title mb-4">Training Completion Status</h2>
          {trainingData.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={trainingData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#24362D" />
                <XAxis dataKey="status" stroke="#91A49A" tick={{ fill: '#91A49A', fontSize: 11 }} />
                <YAxis stroke="#91A49A" tick={{ fill: '#91A49A', fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#B8F36B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-60 flex items-center justify-center text-text-secondary text-sm">No training progress data</div>
          )}
        </div>
      </div>
    </div>
  );
}
