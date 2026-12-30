import React from 'react';
import { Loader2 } from 'lucide-react';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

const sizeMap = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-7 w-7',
};

export const Spinner: React.FC<SpinnerProps> = ({
  size = 'md',
  label,
  className = '',
}) => {
  return (
    <div className={`inline-flex items-center gap-2 text-text-secondary ${className}`}>
      <Loader2 className={`${sizeMap[size]} animate-spin text-navy-900`} />
      {label && <span className="text-sm">{label}</span>}
    </div>
  );
};

export const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    className={`animate-pulse rounded-md bg-slate-200/70 ${className}`}
    aria-hidden="true"
  />
);
