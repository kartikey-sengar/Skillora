'use client';

import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  children,
  className,
  ...props
}) {
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    danger: 'btn-danger',
    ghost: 'text-text-secondary hover:text-text-main hover:bg-bg-card-secondary px-3 py-2 rounded-lg transition-all duration-200 text-sm font-medium',
    link: 'text-accent-primary hover:text-accent-secondary text-sm font-medium underline-offset-4 hover:underline',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <button
      disabled={disabled || loading}
      className={cn(
        variants[variant],
        size !== 'md' && sizes[size],
        'disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2',
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}
