import React from 'react';
import clsx from 'clsx';

export interface ProgressProps {
  value: number; // 0 - 100
  max?: number;
  label?: string;
  showPercent?: boolean;
  className?: string;
  color?: 'primary' | 'success' | 'secondary';
}

export const Progress: React.FC<ProgressProps> = ({
  value,
  max = 100,
  label,
  showPercent = true,
  className,
  color = 'primary',
}) => {
  const percentage = Math.min(100, Math.max(0, Math.round((value / max) * 100)));

  const barColors = {
    primary: 'bg-primary',
    success: 'bg-success',
    secondary: 'bg-secondary',
  };

  return (
    <div className={clsx('w-full flex flex-col gap-1.5', className)}>
      {(label || showPercent) && (
        <div className="flex items-center justify-between text-fs-xs font-semibold text-slate-700">
          <span>{label}</span>
          {showPercent && <span>{percentage}%</span>}
        </div>
      )}
      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
        {/* Semantic progress element for screen readers & native compliance */}
        <progress value={value} max={max} className="sr-only">
          {percentage}%
        </progress>
        <div
          className={clsx('h-full rounded-full transition-all duration-300', barColors[color])}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
