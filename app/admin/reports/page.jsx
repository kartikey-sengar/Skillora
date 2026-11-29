'use client';

import { useState, useEffect } from 'react';
import { Download, Printer, FileBarChart, Users, DollarSign, Briefcase, Target } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default function AdminReportsPage() {
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    fetch('/api/analytics?period=1year')
      .then((r) => r.json())
      .then((d) => setAnalytics(d))
      .catch(() => {});
  }, []);

  const exportCsv = (type) => {
    window.location.href = `/api/reports/export?type=${type}`;
  };

  const ov = analytics?.overview || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-main">Institutional Reports</h1>
          <p className="text-text-secondary text-sm mt-1">
            Export verified programme data in CSV or print institutional summary reports.
          </p>
        </div>
        <button onClick={() => window.print()} className="btn-secondary">
          <Printer className="w-4 h-4" /> Print / Save as PDF
        </button>
      </div>

      {/* Export Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { type: 'earnings', title: 'Earnings Report', desc: 'All verified, pending & rejected payouts', icon: DollarSign },
          { type: 'students', title: 'Student Roster', desc: 'Profiles, departments, tiers & status', icon: Users },
          { type: 'projects', title: 'Projects Report', desc: 'Allocated & completed project outcomes', icon: Briefcase },
          { type: 'bids', title: 'Bid Desk Ledger', desc: 'Complete bidding & allocation history', icon: Target },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.type} className="card flex flex-col justify-between gap-4">
              <div>
                <div className="w-10 h-10 rounded-lg bg-accent-primary/10 text-accent-primary flex items-center justify-center mb-3">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-semibold text-text-main text-base">{item.title}</h3>
                <p className="text-xs text-text-secondary mt-1">{item.desc}</p>
              </div>
              <button onClick={() => exportCsv(item.type)} className="btn-primary w-full justify-center text-xs">
                <Download className="w-3.5 h-3.5" /> Export CSV
              </button>
            </div>
          );
        })}
      </div>

      {/* Summary Snapshot */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <FileBarChart className="w-5 h-5 text-accent-primary" />
          <h2 className="section-title">Executive Programme Summary</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
          <div className="p-4 bg-bg-card-secondary rounded-xl border border-border">
            <p className="text-xs text-text-secondary">Total Verified Earnings</p>
            <p className="font-heading text-xl font-bold text-accent-primary mt-1">{formatCurrency(ov.totalVerifiedEarnings || 0)}</p>
          </div>
          <div className="p-4 bg-bg-card-secondary rounded-xl border border-border">
            <p className="text-xs text-text-secondary">Active Student Participation</p>
            <p className="font-heading text-xl font-bold text-text-main mt-1">{ov.activeStudents || 0} / {ov.totalStudents || 0}</p>
          </div>
          <div className="p-4 bg-bg-card-secondary rounded-xl border border-border">
            <p className="text-xs text-text-secondary">Bid-to-Allocation Rate</p>
            <p className="font-heading text-xl font-bold text-success mt-1">{ov.bidSuccessRate || 0}%</p>
          </div>
          <div className="p-4 bg-bg-card-secondary rounded-xl border border-border">
            <p className="text-xs text-text-secondary">Opportunities Published</p>
            <p className="font-heading text-xl font-bold text-text-main mt-1">{ov.totalOpportunities || 0}</p>
          </div>
          <div className="p-4 bg-bg-card-secondary rounded-xl border border-border">
            <p className="text-xs text-text-secondary">Completed Projects</p>
            <p className="font-heading text-xl font-bold text-text-main mt-1">{ov.completedProjects || 0} / {ov.totalProjects || 0}</p>
          </div>
          <div className="p-4 bg-bg-card-secondary rounded-xl border border-border">
            <p className="text-xs text-text-secondary">Avg. Earnings / Active Student</p>
            <p className="font-heading text-xl font-bold text-accent-secondary mt-1">{formatCurrency(ov.averageEarningsPerStudent || 0)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
