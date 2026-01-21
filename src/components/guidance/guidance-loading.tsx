'use client';

import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import type { TriageResult } from '@/types';
import {
  Activity,
  Package,
  ClipboardList,
  CheckCircle2,
  Loader2,
} from 'lucide-react';

interface GuidanceLoadingProps {
  triageResult: TriageResult | null;
  isComplete?: boolean;
  className?: string;
}

type PhaseStatus = 'pending' | 'active' | 'complete';

interface LoadingPhase {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  duration: number | null; // null means wait for API
}

const LOADING_PHASES: LoadingPhase[] = [
  {
    id: 'analyze',
    label: 'Analyzing injury',
    icon: Activity,
    duration: 1800,
  },
  {
    id: 'supplies',
    label: 'Checking your supplies',
    icon: Package,
    duration: 1500,
  },
  {
    id: 'plan',
    label: 'Building action plan',
    icon: ClipboardList,
    duration: null,
  },
];

export function GuidanceLoadingAnimation({
  triageResult,
  isComplete = false,
  className,
}: GuidanceLoadingProps) {
  const [currentPhase, setCurrentPhase] = useState(0);
  const [phaseStatuses, setPhaseStatuses] = useState<PhaseStatus[]>(
    LOADING_PHASES.map((_, i) => (i === 0 ? 'active' : 'pending'))
  );

  // Auto-advance through timed phases
  useEffect(() => {
    const phase = LOADING_PHASES[currentPhase];
    
    // If current phase has a duration, auto-advance after that time
    if (phase && phase.duration !== null) {
      const timer = setTimeout(() => {
        // Mark current phase as complete
        setPhaseStatuses((prev) => {
          const newStatuses = [...prev];
          newStatuses[currentPhase] = 'complete';
          if (currentPhase + 1 < LOADING_PHASES.length) {
            newStatuses[currentPhase + 1] = 'active';
          }
          return newStatuses;
        });
        
        // Move to next phase
        if (currentPhase + 1 < LOADING_PHASES.length) {
          setCurrentPhase((prev) => prev + 1);
        }
      }, phase.duration);

      return () => clearTimeout(timer);
    }
  }, [currentPhase]);

  // When API completes, mark final phase as complete
  useEffect(() => {
    if (isComplete && currentPhase === LOADING_PHASES.length - 1) {
      setPhaseStatuses((prev) => {
        const newStatuses = [...prev];
        newStatuses[currentPhase] = 'complete';
        return newStatuses;
      });
    }
  }, [isComplete, currentPhase]);

  // Build contextual title based on triage result
  const getContextTitle = () => {
    if (!triageResult) return 'Preparing Your Guidance';
    
    const injuryType = triageResult.injury_type || 'injury';
    const bodyPart = triageResult.body_part;
    
    if (bodyPart && bodyPart.toLowerCase() !== 'unknown') {
      return `${injuryType} on ${bodyPart}`;
    }
    return injuryType;
  };

  return (
    <div
      className={cn(
        'w-full p-8 rounded-2xl',
        'bg-card border-2 border-muted',
        'flex flex-col items-center justify-center',
        'min-h-[400px]',
        className
      )}
    >
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-foreground mb-2">
          Preparing Your Guidance
        </h2>
        <p className="text-lg text-primary font-medium capitalize">
          {getContextTitle()}
        </p>
      </div>

      {/* Phases List */}
      <div className="w-full max-w-sm space-y-4 mb-8">
        {LOADING_PHASES.map((phase, index) => {
          const status = phaseStatuses[index];
          const Icon = phase.icon;
          
          return (
            <div
              key={phase.id}
              className={cn(
                'flex items-center gap-4 p-4 rounded-xl transition-all duration-300',
                status === 'active' && 'bg-primary/10 scale-[1.02]',
                status === 'complete' && 'opacity-60',
                status === 'pending' && 'opacity-40'
              )}
            >
              {/* Icon/Status Indicator */}
              <div
                className={cn(
                  'w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300',
                  status === 'complete' && 'bg-green-500 text-white',
                  status === 'active' && 'bg-primary text-primary-foreground',
                  status === 'pending' && 'bg-muted text-muted-foreground'
                )}
              >
                {status === 'complete' ? (
                  <CheckCircle2 className="w-5 h-5 animate-fade-in-scale" />
                ) : status === 'active' ? (
                  <div className="relative">
                    <Icon className="w-5 h-5" />
                    <Loader2 className="w-10 h-10 absolute -top-2.5 -left-2.5 animate-spin text-primary-foreground/30" />
                  </div>
                ) : (
                  <Icon className="w-5 h-5" />
                )}
              </div>

              {/* Label */}
              <div className="flex-1">
                <p
                  className={cn(
                    'font-medium transition-all duration-300',
                    status === 'active' && 'text-foreground text-lg',
                    status === 'complete' && 'text-muted-foreground line-through',
                    status === 'pending' && 'text-muted-foreground'
                  )}
                >
                  {phase.label}
                  {status === 'active' && '...'}
                </p>
              </div>

              {/* Status Badge */}
              {status === 'complete' && (
                <span className="text-xs font-medium text-green-600 dark:text-green-400 animate-slide-in-right">
                  Done
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Progress Bar */}
      <div className="w-full max-w-sm mb-6">
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className={cn(
              'h-full bg-primary transition-all duration-500 ease-out',
              currentPhase === LOADING_PHASES.length - 1 && !isComplete && 'animate-pulse'
            )}
            style={{
              width: `${((phaseStatuses.filter(s => s === 'complete').length) / LOADING_PHASES.length) * 100 + 
                (phaseStatuses[currentPhase] === 'active' ? (100 / LOADING_PHASES.length) * 0.5 : 0)}%`,
            }}
          />
        </div>
      </div>

      {/* Reassurance Message */}
      <div className="text-center">
        <p className="text-muted-foreground animate-gentle-pulse">
          {currentPhase < 2
            ? 'Stay calm. We are analyzing your situation.'
            : 'Almost ready. Your action plan is being created.'}
        </p>
      </div>
    </div>
  );
}
