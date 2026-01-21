'use client';

import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface ScoreBreakdownProps {
  breakdown: {
    stock_level: number;
    critical_items: number;
    expirations: number;
    completeness: number;
  };
  className?: string;
}

// Maximum points for each category
const MAX_POINTS = {
  stock_level: 25,
  critical_items: 30,
  expirations: 25,
  completeness: 20,
};

const CATEGORY_INFO = {
  stock_level: {
    label: 'Stock Level',
    description: 'Items above minimum threshold',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-4 h-4"
      >
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
        <line x1="12" y1="22.08" x2="12" y2="12" />
      </svg>
    ),
  },
  critical_items: {
    label: 'Critical Items',
    description: 'Essential emergency supplies',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-4 h-4"
      >
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
  expirations: {
    label: 'Expirations',
    description: 'No expired or expiring items',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-4 h-4"
      >
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
  completeness: {
    label: 'Completeness',
    description: 'Coverage across all categories',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="w-4 h-4"
      >
        <polyline points="9 11 12 14 22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
  },
};

function getProgressColor(percentage: number): string {
  if (percentage >= 80) return 'bg-green-500';
  if (percentage >= 60) return 'bg-blue-500';
  if (percentage >= 40) return 'bg-yellow-500';
  if (percentage >= 20) return 'bg-orange-500';
  return 'bg-red-500';
}

function getTextColor(percentage: number): string {
  if (percentage >= 80) return 'text-green-600';
  if (percentage >= 60) return 'text-blue-600';
  if (percentage >= 40) return 'text-yellow-600';
  if (percentage >= 20) return 'text-orange-600';
  return 'text-red-600';
}

export function ScoreBreakdown({ breakdown, className }: ScoreBreakdownProps) {
  const categories = Object.entries(breakdown) as [
    keyof typeof breakdown,
    number
  ][];

  return (
    <div className={cn('space-y-4', className)}>
      {categories.map(([key, score]) => {
        const maxPoints = MAX_POINTS[key];
        const percentage = (score / maxPoints) * 100;
        const info = CATEGORY_INFO[key];

        return (
          <div key={key} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">{info.icon}</span>
                <div>
                  <span className="text-sm font-medium">{info.label}</span>
                  <p className="text-xs text-muted-foreground hidden sm:block">
                    {info.description}
                  </p>
                </div>
              </div>
              <span className={cn('text-sm font-semibold tabular-nums', getTextColor(percentage))}>
                {score}/{maxPoints}
              </span>
            </div>
            <div className="relative">
              <Progress
                value={percentage}
                className="h-2"
              />
              <div
                className={cn(
                  'absolute inset-0 h-2 rounded-full transition-all duration-500',
                  getProgressColor(percentage)
                )}
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
