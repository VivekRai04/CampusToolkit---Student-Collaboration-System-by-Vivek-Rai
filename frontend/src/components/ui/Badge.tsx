import React from 'react';
import clsx from 'clsx';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'neutral';
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  size = 'md',
  className,
}) => {
  const variants = {
    primary: 'bg-primary/10 text-primary border border-primary/20',
    secondary: 'bg-secondary/10 text-secondary border border-secondary/20',
    success: 'bg-success/10 text-success border border-success/20',
    warning: 'bg-warning/15 text-amber-700 border border-warning/30',
    danger: 'bg-danger/10 text-danger border border-danger/20',
    neutral: 'bg-muted text-slate-600 border border-border',
  };

  const sizes = {
    sm: 'text-[11px] px-2 py-0.5 font-medium rounded',
    md: 'text-fs-xs px-2.5 py-1 font-semibold rounded-full',
  };

  return (
    <span className={clsx('inline-flex items-center gap-1.5 font-sans leading-none', variants[variant], sizes[size], className)}>
      {children}
    </span>
  );
};
