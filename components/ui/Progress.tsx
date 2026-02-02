import React from 'react';
import { cn } from '@/lib/utils';

interface ProgressProps {
  value: number; // 0-100
  className?: string;
  showPercentage?: boolean;
}

export function Progress({ value, className, showPercentage = true }: ProgressProps) {
  const percentage = Math.min(100, Math.max(0, value));

  return (
    <div className={cn('w-full', className)}>
      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
        <div
          className="bg-primary h-full transition-all duration-300 ease-in-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showPercentage && (
        <p className="mt-1 text-sm text-gray-600 text-right">{percentage.toFixed(0)}%</p>
      )}
    </div>
  );
}
