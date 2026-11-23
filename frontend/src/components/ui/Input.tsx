import React, { forwardRef } from 'react';
import clsx from 'clsx';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({
  label,
  error,
  helperText,
  className,
  id,
  ...props
}, ref) => {
  const inputId = id || props.name || Math.random().toString(36).substring(7);

  return (
    <div className="flex flex-col gap-1 w-full">
      {label && (
        <label htmlFor={inputId} className="text-fs-xs font-semibold text-slate-700">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        className={clsx(
          'w-full px-3.5 py-2 rounded-lg text-fs-sm bg-surface border transition-colors outline-none',
          error
            ? 'border-danger focus:border-danger ring-1 ring-danger/30'
            : 'border-border focus:border-primary ring-1 ring-primary/20',
          className
        )}
        {...props}
      />
      {error ? (
        <span className="text-fs-xs text-danger">{error}</span>
      ) : helperText ? (
        <span className="text-fs-xs text-slate-500">{helperText}</span>
      ) : null}
    </div>
  );
});

Input.displayName = 'Input';
