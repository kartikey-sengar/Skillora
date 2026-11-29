'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import {
  DollarSign, Briefcase, FileText, Clock, TrendingUp,
  TrendingDown, ArrowRight, Calendar, Bell, CheckCircle,
  AlertTriangle, ChevronRight, Zap, Award, Star
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar
} from 'recharts';
import Link from 'next/link';
import { formatCurrency, formatDate, formatRelativeTime, getGreeting, getTierBadge } from '@/lib/utils';
import { StatusBadge } from '@/components/ui/Badge';
import { StatCardSkeleton, Skeleton } from '@/components/ui/Skeleton';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function StatCard({ icon: Icon, label, value, sub, trend, color = 'accent' }) {
  const colors = {
    accent: 'bg-accent-primary/10 text-accent-primary',
    warning: 'bg-warning/10 text-warning',
    success: 'bg-success/10 text-success',
    muted: 'bg-bg-muted text-text-secondary',
  };

  return (
    <div className="card hover:border-accent-primary/20 transition-all duration-200">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colors[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-medium ${trend >= 0 ? 'text-success' : 'text-danger'}`}>
            {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <p className="stat-number mb-1">{value}</p>
      <p className="text-text-secondary text-sm">{label}</p>
      {sub && <p className="text-xs text-text-secondary/70 mt-0.5">{sub}</p>}
    </div>
  );
}

function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-bg-card border border-border rounded-xl px-4 py-3 shadow-xl">
        <p className="text-text-secondary text-xs mb-1">{label}</p>
        <p className="text-accent-primary font-semibold">{formatCurrency(payload[0].value)}</p>
      </div>
    );
  }
  return null;
}

function WorkHourMeter({ used, limit }) {
  const pct = Math.min((used / limit) * 100, 100);
  const isWarning = pct >= 80;
  const isCritical = pct >= 100;

  const color = isCritical
    ? 'bg-danger'
    : isWarning
    ? 'bg-warning'
    : 'bg-accent-primary';

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <span className="text-text-secondary text-sm">Weekly Hours Used</span>
        <span className={`font-heading font-bold text-sm ${isCritical ? 'text-danger' : isWarning ? 'text-warning' : 'text-accent-primary'}`}>
          {used} / {limit}h
        </span>
      </div>
      <div className="h-2 bg-bg-muted rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-xs text-text-secondary">{Math.round(pct)}% used</span>
        <span className="text-xs text-text-secondary">{Math.max(0, limit - used).toFixed(1)}h remaining</span>
      </div>
      {isWarning && !isCritical && (
        <div className="flex items-center gap-1.5 mt-2 text-warning text-xs">
          <AlertTriangle className="w-3 h-3" />
          Approaching weekly limit
        </div>
      )}
      {isCritical && (
        <div className="flex items-center gap-1.5 mt-2 text-danger text-xs">
          <AlertTriangle className="w-3 h-3" />
          Weekly limit reached
        </div>
      )}
    </div>
  );
}

export default function StudentDashboard() {
  const { data: session } = useSession();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await fetch('/api/dashboard');
        const json = await res.json();
        setData(json);
      } catch {}
      setLoading(false);
    };
    fetchDashboard();
  }, []);

  // Build chart data from monthly earnings
  const chartData = data?.monthlyEarnings
    ? data.monthlyEarnings.map((m) => ({
        month: MONTHS[(m._id.month - 1)],
        earnings: m.total,
      }))
    : [];

  const tierColors = {
    beginner: '#91A49A',
    intermediate: '#F5BE55',
    advanced: '#00E59B',
    expert: '#B8F36B',
  };

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-main">
            {getGreeting()}, {session?.user?.name?.split(' ')[0] || 'Student'} 👋
          </h1>
          <p className="text-text-secondary text-sm mt-0.5">
            Here&apos;s what&apos;s happening with your SKILLORA journey today.
          </p>
        </div>
        <div className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium ${getTierBadge(session?.user?.capabilityTier || 'beginner')}`}>
          <Award className="w-3.5 h-3.5" />
          {(session?.user?.capabilityTier || 'Beginner').charAt(0).toUpperCase() + (session?.user?.capabilityTier || 'beginner').slice(1)} Tier
        </div>
      </div>

      {/* Stats Row */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <StatCardSkeleton key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={DollarSign}
            label="Verified Earnings"
            value={formatCurrency(data?.stats?.verifiedEarnings || 0)}
            color="success"
            trend={12}
          />
          <StatCard
            icon={Briefcase}
            label="Active Projects"
            value={data?.stats?.activeProjects || 0}
            color="accent"
          />
          <StatCard
            icon={FileText}
            label="Pending Bids"
            value={data?.stats?.pendingBids || 0}
            color="warning"
          />
          <StatCard
            icon={Clock}
            label="Weekly Hours"
            value={`${data?.stats?.weeklyHours || 0}h`}
            sub="This week"
            color="muted"
          />
        </div>
      )}

      {/* Main Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Earnings Chart - 2 cols */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="section-title">Earnings Overview</h2>
              <p className="text-text-secondary text-sm mt-0.5">Last 6 months of verified earnings</p>
            </div>
            <Link href="/student/earnings" className="text-xs text-accent-primary hover:text-accent-secondary flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {loading ? (
            <Skeleton className="h-48 w-full rounded-lg" />
          ) : chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                <defs>
                  <linearGradient id="earningsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00E59B" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00E59B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#24362D" />
                <XAxis dataKey="month" stroke="#91A49A" tick={{ fill: '#91A49A', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#91A49A" tick={{ fill: '#91A49A', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="earnings" stroke="#00E59B" strokeWidth={2} fill="url(#earningsGrad)" dot={false} activeDot={{ r: 4, fill: '#00E59B' }} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex flex-col items-center justify-center text-text-secondary">
              <DollarSign className="w-10 h-10 mb-2 opacity-30" />
              <p className="text-sm">No earnings data yet</p>
              <p className="text-xs mt-1">Complete projects to see your earnings chart</p>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="space-y-5">
          {/* Work Hours */}
          <div className="card">
            <h2 className="section-title mb-4">Work Balance</h2>
            {loading ? (
              <Skeleton className="h-20 rounded-lg" />
            ) : (
              <WorkHourMeter used={data?.stats?.weeklyHours || 0} limit={15} />
            )}
          </div>

          {/* Quick links */}
          <div className="card">
            <h2 className="section-title mb-3">Quick Actions</h2>
            <div className="space-y-1.5">
              {[
                { label: 'Browse Opportunities', href: '/student/opportunities', icon: Briefcase },
                { label: 'Log Work Hours', href: '/student/hours', icon: Clock },
                { label: 'Submit Earning', href: '/student/earnings', icon: DollarSign },
                { label: 'View Calendar', href: '/student/calendar', icon: Calendar },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-bg-card-secondary group transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4 text-text-secondary group-hover:text-accent-primary transition-colors" />
                      <span className="text-sm text-text-secondary group-hover:text-text-main transition-colors">{item.label}</span>
                    </div>
                    <ChevronRight className="w-3 h-3 text-text-secondary/50 group-hover:text-accent-primary transition-colors" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recommended Opportunities */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Recommended Opportunities</h2>
            <Link href="/student/opportunities" className="text-xs text-accent-primary hover:text-accent-secondary flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => <Skeleton key={i} className="h-20 rounded-lg" />)}
            </div>
          ) : data?.recommendedOpportunities?.length > 0 ? (
            <div className="space-y-3">
              {data.recommendedOpportunities.slice(0, 3).map((opp) => (
                <Link
                  key={opp._id}
                  href={`/student/opportunities`}
                  className="block p-3.5 bg-bg-card-secondary rounded-xl border border-border hover:border-accent-primary/30 transition-all group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-main group-hover:text-accent-primary transition-colors truncate">{opp.title}</p>
                      <p className="text-xs text-text-secondary mt-0.5">{opp.category}</p>
                    </div>
                    <span className="badge-success text-xs flex-shrink-0">
                      ₹{opp.budget?.min?.toLocaleString()}–{opp.budget?.max?.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs text-text-secondary/70">
                      Deadline: {formatDate(opp.deadline)}
                    </span>
                    <span className="text-xs text-text-secondary/40">•</span>
                    <span className="badge-muted capitalize text-xs">{opp.minimumTier}</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-text-secondary">
              <Briefcase className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No opportunities available right now</p>
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Recent Activity</h2>
            <Link href="/student/notifications" className="text-xs text-accent-primary hover:text-accent-secondary flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 rounded-lg" />)}
            </div>
          ) : data?.recentNotifications?.length > 0 ? (
            <div className="space-y-2">
              {data.recentNotifications.map((n) => (
                <div key={n._id} className={`flex gap-3 p-3 rounded-lg ${!n.readStatus ? 'bg-accent-primary/5 border border-accent-primary/10' : 'bg-bg-card-secondary'}`}>
                  <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${!n.readStatus ? 'bg-accent-primary' : 'bg-border'}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-text-main font-medium leading-tight">{n.title}</p>
                    <p className="text-xs text-text-secondary mt-0.5 leading-tight">{n.message}</p>
                    <p className="text-xs text-text-secondary/50 mt-1">{formatRelativeTime(n.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-text-secondary">
              <Bell className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No recent activity</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Bids */}
      {!loading && data?.recentBids?.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">Recent Bids</h2>
            <Link href="/student/bids" className="text-xs text-accent-primary hover:text-accent-secondary flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-2">
            {data.recentBids.map((bid) => (
              <div key={bid._id} className="flex items-center justify-between p-3 bg-bg-card-secondary rounded-lg border border-border">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-main truncate">{bid.opportunityId?.title || 'Unknown Opportunity'}</p>
                  <p className="text-xs text-text-secondary mt-0.5">Proposed: {formatCurrency(bid.proposedAmount)}</p>
                </div>
                <StatusBadge status={bid.status} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
