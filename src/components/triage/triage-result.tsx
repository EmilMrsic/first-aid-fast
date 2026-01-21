'use client';

import { cn } from '@/lib/utils';
import type { TriageResult, Severity } from '@/types';
import {
  AlertTriangle,
  Phone,
  ArrowRight,
  Shield,
  AlertCircle,
  Activity,
  Loader2,
} from 'lucide-react';

interface TriageResultProps {
  result: TriageResult | null;
  isLoading?: boolean;
  onContinue: () => void;
  className?: string;
}

// Severity configuration for visual styling
const SEVERITY_CONFIG: Record<
  Severity,
  {
    label: string;
    bgColor: string;
    textColor: string;
    borderColor: string;
    icon: React.ReactNode;
  }
> = {
  low: {
    label: 'Low Severity',
    bgColor: 'bg-green-100 dark:bg-green-900/30',
    textColor: 'text-green-800 dark:text-green-200',
    borderColor: 'border-green-300 dark:border-green-700',
    icon: <Shield className="w-6 h-6" />,
  },
  moderate: {
    label: 'Moderate Severity',
    bgColor: 'bg-yellow-100 dark:bg-yellow-900/30',
    textColor: 'text-yellow-800 dark:text-yellow-200',
    borderColor: 'border-yellow-300 dark:border-yellow-700',
    icon: <AlertCircle className="w-6 h-6" />,
  },
  high: {
    label: 'High Severity',
    bgColor: 'bg-orange-100 dark:bg-orange-900/30',
    textColor: 'text-orange-800 dark:text-orange-200',
    borderColor: 'border-orange-300 dark:border-orange-700',
    icon: <AlertTriangle className="w-6 h-6" />,
  },
  emergency: {
    label: 'EMERGENCY',
    bgColor: 'bg-red-100 dark:bg-red-900/30',
    textColor: 'text-red-800 dark:text-red-200',
    borderColor: 'border-red-400 dark:border-red-600',
    icon: <Activity className="w-6 h-6" />,
  },
};

export function TriageResultDisplay({
  result,
  isLoading = false,
  onContinue,
  className,
}: TriageResultProps) {
  if (isLoading) {
    return (
      <div
        className={cn(
          'w-full p-8 rounded-2xl',
          'bg-card border-2 border-muted',
          'flex flex-col items-center justify-center',
          'min-h-[300px]',
          className
        )}
      >
        <Loader2 className="w-12 h-12 animate-spin text-primary mb-4" />
        <p className="text-xl font-medium text-muted-foreground animate-pulse">
          Analyzing your situation...
        </p>
        <p className="text-muted-foreground mt-2">
          Stay calm. Help is on the way.
        </p>
      </div>
    );
  }

  if (!result) {
    return null;
  }

  const severity = SEVERITY_CONFIG[result.severity];

  return (
    <div
      className={cn(
        'w-full rounded-2xl overflow-hidden',
        'border-2',
        severity.borderColor,
        className
      )}
    >
      {/* Severity Header */}
      <div
        className={cn(
          'px-6 py-4',
          severity.bgColor,
          severity.textColor,
          'flex items-center gap-4'
        )}
      >
        {severity.icon}
        <span className="text-xl font-bold">{severity.label}</span>
      </div>

      {/* Content */}
      <div className="p-6 bg-card space-y-6">
        {/* 911 Warning */}
        {result.requires_911 && (
          <div
            className={cn(
              'p-5 rounded-xl',
              'bg-red-50 dark:bg-red-950/50',
              'border-2 border-red-300 dark:border-red-700',
              'flex items-start gap-4'
            )}
            role="alert"
          >
            <div className="p-3 bg-red-500 rounded-full text-white shrink-0">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-red-800 dark:text-red-200">
                Call 911 Immediately
              </h3>
              <p className="text-lg text-red-700 dark:text-red-300 mt-1">
                This situation requires emergency medical services.
                Follow the guidance below while waiting for help.
              </p>
              <a
                href="tel:911"
                className={cn(
                  'inline-flex items-center gap-2 mt-3',
                  'px-6 py-3 rounded-xl',
                  'bg-red-600 hover:bg-red-700 text-white',
                  'font-semibold text-lg',
                  'transition-colors duration-200'
                )}
              >
                <Phone className="w-5 h-5" />
                Call 911
              </a>
            </div>
          </div>
        )}

        {/* Summary */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-muted-foreground">
            Assessment Summary
          </h3>
          <p className="text-xl leading-relaxed">{result.summary}</p>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-muted/50 rounded-xl">
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              Affected Area
            </p>
            <p className="text-lg font-semibold mt-1">{result.body_part}</p>
          </div>
          <div className="p-4 bg-muted/50 rounded-xl">
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              Injury Type
            </p>
            <p className="text-lg font-semibold mt-1">{result.injury_type}</p>
          </div>
          <div className="p-4 bg-muted/50 rounded-xl">
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              Patient Type
            </p>
            <p className="text-lg font-semibold mt-1 capitalize">
              {result.patient_type}
            </p>
          </div>
          <div className="p-4 bg-muted/50 rounded-xl">
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
              Keywords
            </p>
            <div className="flex flex-wrap gap-1 mt-1">
              {result.keywords.slice(0, 3).map((keyword) => (
                <span
                  key={keyword}
                  className="px-2 py-0.5 bg-secondary rounded text-sm"
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Continue Button */}
        <button
          onClick={onContinue}
          className={cn(
            'w-full py-5 px-8',
            'bg-primary hover:bg-primary/90 text-primary-foreground',
            'rounded-2xl text-xl font-semibold',
            'flex items-center justify-center gap-3',
            'transition-all duration-200',
            'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
            'shadow-lg hover:shadow-xl'
          )}
        >
          <span>Continue to Guidance</span>
          <ArrowRight className="w-6 h-6" />
        </button>

        {/* Reassurance */}
        <p className="text-center text-muted-foreground">
          Step-by-step instructions are ready for you.
        </p>
      </div>
    </div>
  );
}
