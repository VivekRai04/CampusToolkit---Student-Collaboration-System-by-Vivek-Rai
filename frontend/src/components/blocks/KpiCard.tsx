import React from 'react';
import { Card } from '../ui/Card';
import clsx from 'clsx';

export interface KpiCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  icon: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'warning';
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  subtext,
  icon,
  variant = 'primary',
}) => {
  const iconVariants = {
    primary: 'bg-primary/10 text-primary border-primary/20',
    secondary: 'bg-secondary/10 text-secondary border-secondary/20',
    success: 'bg-success/10 text-success border-success/20',
    warning: 'bg-warning/15 text-amber-700 border-warning/30',
  };

  return (
    <Card className="flex items-center justify-between">
      <div>
        <p className="text-fs-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</p>
        <p className="text-fs-3xl font-extrabold text-slate-900 mt-1">{value}</p>
        {subtext && <p className="text-fs-xs text-slate-400 mt-0.5">{subtext}</p>}
      </div>
      <div className={clsx('w-12 h-12 rounded-xl border flex items-center justify-center', iconVariants[variant])}>
        {icon}
      </div>
    </Card>
  );
};
