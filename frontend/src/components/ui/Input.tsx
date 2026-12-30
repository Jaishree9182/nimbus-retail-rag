import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  helperText,
  error,
  leftIcon,
  id,
  className = '',
  ...props
}) => {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-navy-900 leading-none"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          className={[
            'w-full h-10 rounded-lg bg-white border text-sm text-navy-900 placeholder:text-text-muted transition-all duration-150',
            'focus:outline-none focus:ring-2 focus:ring-navy-900/15 focus:border-navy-800',
            'hover:border-border-strong',
            'disabled:bg-canvas disabled:text-text-muted disabled:cursor-not-allowed',
            error ? 'border-red-300 focus:border-red-500 focus:ring-red-500/15' : 'border-border',
            leftIcon ? 'pl-9 pr-3.5' : 'px-3.5',
            className,
          ].join(' ')}
          {...props}
        />
      </div>
      {error ? (
        <p className="text-xs text-red-600">{error}</p>
      ) : (
        helperText && <p className="text-xs text-text-secondary">{helperText}</p>
      )}
    </div>
  );
};
