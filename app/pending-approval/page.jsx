'use client';

import Link from 'next/link';
import { signOut } from 'next-auth/react';
import { Clock, Zap, LogOut } from 'lucide-react';

export default function PendingApprovalPage() {
  return (
    <div className="min-h-screen bg-bg-main flex items-center justify-center p-4">
      <div className="max-w-md w-full card text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-warning/10 border border-warning/20 flex items-center justify-center mx-auto">
          <Clock className="w-7 h-7 text-warning" />
        </div>
        <div>
          <h1 className="font-heading text-2xl font-bold text-text-main mb-2">
            Account Pending Approval
          </h1>
          <p className="text-text-secondary text-sm leading-relaxed">
            Your SKILLORA student registration has been received and is currently awaiting
            approval from your institutional Programme Coordinator.
          </p>
        </div>
        <div className="p-4 bg-bg-card-secondary rounded-xl border border-border text-xs text-text-secondary">
          Once approved, you will be able to access training modules, browse opportunities,
          submit project bids, and track your verified earnings.
        </div>
        <div className="flex gap-3 pt-2">
          <Link href="/" className="btn-secondary flex-1 justify-center">
            Back to Home
          </Link>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="btn-primary flex-1 justify-center"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
