'use client';

import { cn } from '@/lib/utils';

export function Badge({ variant = 'muted', children, className }) {
  const variants = {
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
    accent: 'badge-accent',
    muted: 'badge-muted',
  };

  return (
    <span className={cn(variants[variant] || 'badge-muted', className)}>
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const configs = {
    pending: { variant: 'warning', label: 'Pending' },
    shortlisted: { variant: 'accent', label: 'Shortlisted' },
    accepted: { variant: 'success', label: 'Accepted' },
    rejected: { variant: 'danger', label: 'Rejected' },
    withdrawn: { variant: 'muted', label: 'Withdrawn' },
    allocated: { variant: 'accent', label: 'Allocated' },
    'in-progress': { variant: 'warning', label: 'In Progress' },
    'submitted-for-review': { variant: 'warning', label: 'Under Review' },
    completed: { variant: 'success', label: 'Completed' },
    cancelled: { variant: 'danger', label: 'Cancelled' },
    verified: { variant: 'success', label: 'Verified' },
    active: { variant: 'success', label: 'Active' },
    suspended: { variant: 'danger', label: 'Suspended' },
    'not-started': { variant: 'muted', label: 'Not Started' },
    open: { variant: 'success', label: 'Open' },
    closed: { variant: 'muted', label: 'Closed' },
    draft: { variant: 'muted', label: 'Draft' },
    filled: { variant: 'accent', label: 'Filled' },
    beginner: { variant: 'muted', label: 'Beginner' },
    intermediate: { variant: 'warning', label: 'Intermediate' },
    advanced: { variant: 'accent', label: 'Advanced' },
    expert: { variant: 'success', label: 'Expert' },
  };

  const config = configs[status?.toLowerCase()] || { variant: 'muted', label: status };
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
