'use client';

import { useState, useEffect } from 'react';
import { Award, CheckCircle, Circle, TrendingUp, Briefcase, DollarSign, Clock, Target } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Skeleton } from '@/components/ui/Skeleton';

function CapabilityOrbit({ tier, pct }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  const nextTier = {
    beginner: 'Intermediate',
    intermediate: 'Advanced',
    advanced: 'Expert',
    expert: 'Max Tier Reached',
  };

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-36 h-36 flex items-center justify-center flex-shrink-0">
        <svg className="w-36 h-36 -rotate-90" viewBox="0 0 128 128">
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="#24362D"
            strokeWidth="10"
          />
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke="#00E59B"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-700"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-heading text-2xl font-bold text-text-main">{pct}%</span>
          <span className="text-[10px] uppercase tracking-wider text-accent-primary font-semibold">
            {tier || 'beginner'}
          </span>
        </div>
      </div>

      <div className="space-y-2 text-center sm:text-left">
        <p className="text-xs uppercase tracking-wider text-text-secondary">Capability Orbit</p>
        <h3 className="font-heading text-xl font-bold text-text-main capitalize">
          {tier || 'Beginner'} Tier
        </h3>
        <p className="text-xs text-text-secondary">
          Next target: <span className="text-accent-secondary font-medium">{nextTier[tier] || 'Intermediate'}</span>
        </p>
        <p className="text-xs text-text-secondary/70">
          Complete training programmes and verified projects to qualify for coordinator tier promotion.
        </p>
      </div>
    </div>
  );
}

export default function StudentPerformancePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/student/performance');
        const json = await res.json();
        setData(json);
      } catch {}
      setLoading(false);
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  const m = data?.metrics || {};
  const journey = data?.journey || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-text-main">Performance Report</h1>
        <p className="text-text-secondary text-sm mt-1">
          Your personal capability progression, bid success, and earning journey.
        </p>
      </div>

      {/* Capability Orbit + Key Stats */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-1 flex items-center">
          <CapabilityOrbit tier={data?.user?.capabilityTier} pct={m.trainingCompletionPct || 0} />
        </div>

        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[
            { label: 'Verified Earnings', value: formatCurrency(m.totalVerifiedEarnings || 0), icon: DollarSign, color: 'text-success' },
            { label: 'Bid Success Rate', value: `${m.bidSuccessRate || 0}%`, icon: Target, color: 'text-accent-primary' },
            { label: 'Projects Completed', value: `${m.completedProjects || 0} / ${m.totalProjects || 0}`, icon: Briefcase, color: 'text-accent-secondary' },
            { label: 'Bids Submitted', value: m.totalBids || 0, icon: TrendingUp, color: 'text-warning' },
            { label: 'Trainings Completed', value: `${m.completedTrainings || 0} / ${m.activeTrainings || 0}`, icon: Award, color: 'text-accent-primary' },
            { label: 'Total Hours Logged', value: `${m.totalHoursLogged || 0}h`, icon: Clock, color: 'text-text-main' },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="card">
                <Icon className={`w-5 h-5 mb-2 ${stat.color}`} />
                <p className={`font-heading text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                <p className="text-xs text-text-secondary mt-0.5">{stat.label}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* My Earning Journey */}
      <div className="card">
        <h2 className="section-title mb-5">My Earning Journey</h2>
        <div className="space-y-4">
          {journey.map((step, idx) => (
            <div key={step.key} className="flex items-start gap-4">
              <div className="flex flex-col items-center">
                {step.completed ? (
                  <div className="w-7 h-7 rounded-full bg-accent-primary/20 border border-accent-primary flex items-center justify-center text-accent-primary">
                    <CheckCircle className="w-4 h-4" />
                  </div>
                ) : (
                  <div className="w-7 h-7 rounded-full bg-bg-card-secondary border border-border flex items-center justify-center text-text-secondary/40">
                    <Circle className="w-4 h-4" />
                  </div>
                )}
                {idx < journey.length - 1 && (
                  <div className={`w-0.5 h-8 mt-1 ${step.completed ? 'bg-accent-primary/40' : 'bg-border'}`} />
                )}
              </div>
              <div className="flex-1 pt-0.5">
                <div className="flex items-center justify-between">
                  <p className={`text-sm font-medium ${step.completed ? 'text-text-main' : 'text-text-secondary'}`}>
                    {step.label}
                  </p>
                  <span className="text-xs text-text-secondary">
                    {step.date ? formatDate(step.date) : 'Pending'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
