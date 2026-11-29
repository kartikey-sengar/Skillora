import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, isAfter, isBefore, startOfWeek, endOfWeek } from 'date-fns';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date) {
  if (!date) return 'N/A';
  return format(new Date(date), 'dd MMM yyyy');
}

export function formatDateTime(date) {
  if (!date) return 'N/A';
  return format(new Date(date), 'dd MMM yyyy, hh:mm a');
}

export function formatRelativeTime(date) {
  if (!date) return 'N/A';
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function getInitials(name) {
  if (!name) return 'U';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function getStatusColor(status) {
  const colors = {
    // Bid statuses
    pending: 'badge-warning',
    shortlisted: 'badge-accent',
    accepted: 'badge-success',
    rejected: 'badge-danger',
    withdrawn: 'badge-muted',
    // Project statuses
    allocated: 'badge-accent',
    'in-progress': 'badge-warning',
    'submitted-for-review': 'badge-warning',
    completed: 'badge-success',
    cancelled: 'badge-danger',
    // Earning statuses
    verified: 'badge-success',
    // Account statuses
    active: 'badge-success',
    suspended: 'badge-danger',
    // Generic
    open: 'badge-success',
    closed: 'badge-muted',
    draft: 'badge-muted',
  };
  return colors[status?.toLowerCase()] || 'badge-muted';
}

export function getTierColor(tier) {
  const colors = {
    beginner: 'text-text-secondary',
    intermediate: 'text-warning',
    advanced: 'text-accent-primary',
    expert: 'text-accent-secondary',
  };
  return colors[tier?.toLowerCase()] || 'text-text-secondary';
}

export function getTierBadge(tier) {
  const badges = {
    beginner: 'badge-muted',
    intermediate: 'badge-warning',
    advanced: 'badge-accent',
    expert: 'badge-success',
  };
  return badges[tier?.toLowerCase()] || 'badge-muted';
}

export function getCurrentWeekRange() {
  const now = new Date();
  const start = startOfWeek(now, { weekStartsOn: 1 });
  const end = endOfWeek(now, { weekStartsOn: 1 });
  return { start, end };
}

export function isInCurrentWeek(date) {
  const { start, end } = getCurrentWeekRange();
  const d = new Date(date);
  return isAfter(d, start) && isBefore(d, end);
}

export function truncate(str, length = 100) {
  if (!str) return '';
  return str.length > length ? str.substring(0, length) + '...' : str;
}

export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function generateAvatarColor(name) {
  const colors = [
    'from-accent-primary to-accent-secondary',
    'from-blue-500 to-purple-500',
    'from-orange-500 to-pink-500',
    'from-teal-500 to-cyan-500',
  ];
  const index = name ? name.charCodeAt(0) % colors.length : 0;
  return colors[index];
}

export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function parseError(error) {
  if (typeof error === 'string') return error;
  if (error?.message) return error.message;
  return 'An unexpected error occurred';
}

export function calculateWeeklyHours(worklogs) {
  const { start, end } = getCurrentWeekRange();
  return worklogs
    .filter((log) => {
      const d = new Date(log.date);
      return isAfter(d, start) && isBefore(d, end);
    })
    .reduce((sum, log) => sum + (log.hours || 0), 0);
}
