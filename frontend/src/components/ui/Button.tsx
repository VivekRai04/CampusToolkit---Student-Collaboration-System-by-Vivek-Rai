import React from 'react';
import clsx from 'clsx';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  className,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60 disabled:cursor-not-allowed select-none cursor-pointer';

  const variants = {
    primary: 'bg-primary text-white hover:bg-primary-dark focus-visible:outline-primary active:scale-[0.98]',
    secondary: 'bg-secondary text-white hover:bg-secondary-dark focus-visible:outline-secondary active:scale-[0.98]',
    outline: 'border border-border bg-surface text-slate-700 hover:bg-muted active:scale-[0.98]',
    ghost: 'bg-transparent text-slate-700 hover:bg-muted active:scale-[0.98]',
    danger: 'bg-danger text-white hover:opacity-90 focus-visible:outline-danger active:scale-[0.98]',
    success: 'bg-success text-white hover:opacity-90 focus-visible:outline-success active:scale-[0.98]',
  };

  const sizes = {
    sm: 'text-fs-xs px-2.5 py-1.5 gap-1.5',
    md: 'text-fs-sm px-4 py-2 gap-2',
    lg: 'text-fs-base px-5 py-2.5 gap-2.5',
  };

  return (
    <button
      className={clsx(baseStyles, variants[variant], sizes[size], className)}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-1.5" />
      )}
      {children}
    </button>
  );
};
