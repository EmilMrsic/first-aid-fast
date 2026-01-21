'use client';

import { useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import type { GuidanceStep } from '@/types';
import {
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  Volume2,
  VolumeX,
  Package,
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { ItemImageCard } from '@/components/guidance/item-image-card';

interface EmergencyStepProps {
  step: GuidanceStep;
  totalSteps: number;
  currentStepIndex: number;
  onNext: () => void;
  onBack: () => void;
  onComplete: () => void;
  isFirst: boolean;
  isLast: boolean;
  autoRead?: boolean;
  onToggleAutoRead?: () => void;
  className?: string;
}

// Simple TTS hook
function useSpeech() {
  const speak = useCallback((text: string) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.85;
    utterance.pitch = 1;
    utterance.volume = 1;
    window.speechSynthesis.speak(utterance);
  }, []);

  const stop = useCallback(() => {
    if (typeof window === 'undefined') return;
    window.speechSynthesis?.cancel();
  }, []);

  return { speak, stop };
}

export function EmergencyStep({
  step,
  totalSteps,
  currentStepIndex,
  onNext,
  onBack,
  onComplete,
  isFirst,
  isLast,
  autoRead = false,
  onToggleAutoRead,
  className,
}: EmergencyStepProps) {
  const { speak, stop } = useSpeech();

  // Auto-read instruction when step changes
  useEffect(() => {
    if (autoRead) {
      const textToRead = step.warning
        ? `Step ${step.step_number}. ${step.instruction}. Warning: ${step.warning}`
        : `Step ${step.step_number}. ${step.instruction}`;
      speak(textToRead);
    }

    return () => {
      stop();
    };
  }, [step, autoRead, speak, stop]);

  // Manual read aloud
  const handleReadAloud = () => {
    const textToRead = step.warning
      ? `Step ${step.step_number}. ${step.instruction}. Warning: ${step.warning}`
      : `Step ${step.step_number}. ${step.instruction}`;
    speak(textToRead);
  };

  const progressPercent = ((currentStepIndex + 1) / totalSteps) * 100;

  return (
    <div className={cn('flex flex-col min-h-[calc(100vh-100px)] px-4 py-4', className)}>
      {/* Progress bar */}
      <div className="mb-5">
        <Progress
          value={progressPercent}
          className="h-1.5 bg-[hsl(var(--emergency-bg-card))]"
          indicatorClassName="bg-[hsl(var(--emergency-accent))]"
        />
      </div>

      {/* Step header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          {/* Step number badge */}
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[hsl(var(--emergency-accent))]/15 text-[hsl(var(--emergency-accent))]">
            <span className="font-display text-lg font-bold">{currentStepIndex + 1}</span>
          </div>
          <span className="text-sm text-[hsl(var(--emergency-text-muted))]">
            of {totalSteps} steps
          </span>
        </div>

        {/* Auto-read toggle */}
        <button
          type="button"
          onClick={onToggleAutoRead}
          className={cn(
            'flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors duration-150',
            autoRead
              ? 'bg-[hsl(var(--emergency-accent))]/15 text-[hsl(var(--emergency-accent))]'
              : 'bg-[hsl(var(--emergency-bg-card))] text-[hsl(var(--emergency-text-muted))] hover:text-[hsl(var(--emergency-text-secondary))]'
          )}
          aria-label={autoRead ? 'Turn off auto-read' : 'Turn on auto-read'}
        >
          {autoRead ? (
            <Volume2 className="h-4 w-4" />
          ) : (
            <VolumeX className="h-4 w-4" />
          )}
          <span className="hidden sm:inline text-xs font-medium">
            {autoRead ? 'Auto' : 'Off'}
          </span>
        </button>
      </div>

      {/* Main instruction card */}
      <div className="flex-1 flex flex-col">
        <div className="emergency-step-card flex-1 flex flex-col">
          {/* Instruction text */}
          <div className="flex-1 flex items-center justify-center py-6">
            <p className="emergency-instruction text-center max-w-xl">
              {step.instruction}
            </p>
          </div>

          {/* Warning */}
          {step.warning && (
            <div className="emergency-warning flex items-start gap-3 mb-5">
              <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
              <p className="text-sm font-medium">{step.warning}</p>
            </div>
          )}

          {/* Required items with images */}
          {step.required_items.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[hsl(var(--emergency-text-secondary))]">
                <Package className="h-4 w-4" />
                <span className="text-sm font-medium">Supplies needed</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {step.required_items.map((item, index) => (
                  <ItemImageCard
                    key={`${item.name}-${index}`}
                    item={item}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation buttons */}
      <div className="flex items-center gap-3 mt-5 pt-4 border-t border-[hsl(var(--emergency-text-muted))]/10">
        {/* Back button */}
        <button
          type="button"
          onClick={onBack}
          disabled={isFirst}
          className={cn(
            'flex items-center justify-center gap-2 px-4 py-3',
            'rounded-lg text-sm font-medium',
            'transition-colors duration-150',
            'focus:outline-none focus:ring-2 focus:ring-[hsl(var(--emergency-accent))]/50',
            'min-w-[90px]',
            'active:scale-[0.98]',
            isFirst
              ? 'bg-[hsl(var(--emergency-bg-card))] text-[hsl(var(--emergency-text-muted))] cursor-not-allowed opacity-50'
              : 'bg-[hsl(var(--emergency-bg-elevated))] text-[hsl(var(--emergency-text-secondary))] hover:bg-[hsl(var(--emergency-bg-card))] hover:text-[hsl(var(--emergency-text))]'
          )}
        >
          <ChevronLeft className="h-4 w-4" />
          Back
        </button>

        {/* Read aloud button */}
        <button
          type="button"
          onClick={handleReadAloud}
          className={cn(
            'flex items-center justify-center p-3',
            'rounded-lg',
            'bg-[hsl(var(--emergency-bg-elevated))] text-[hsl(var(--emergency-text-secondary))]',
            'hover:bg-[hsl(var(--emergency-bg-card))] hover:text-[hsl(var(--emergency-text))]',
            'transition-colors duration-150',
            'focus:outline-none focus:ring-2 focus:ring-[hsl(var(--emergency-accent))]/50',
            'active:scale-[0.98]'
          )}
          aria-label="Read this step aloud"
        >
          <Volume2 className="h-4 w-4" />
        </button>

        {/* Next/Complete button */}
        {isLast ? (
          <button
            type="button"
            onClick={onComplete}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 px-5 py-3',
              'bg-[hsl(var(--emergency-success))]',
              'text-white',
              'rounded-lg text-sm font-semibold',
              'transition-colors duration-150',
              'focus:outline-none focus:ring-2 focus:ring-[hsl(var(--emergency-success))]/50',
              'shadow-md',
              'hover:bg-[hsl(var(--emergency-success))]/90',
              'active:scale-[0.98]'
            )}
          >
            <CheckCircle2 className="h-4 w-4" />
            Complete
          </button>
        ) : (
          <button
            type="button"
            onClick={onNext}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 px-5 py-3',
              'bg-[hsl(var(--emergency-accent))]',
              'text-white',
              'rounded-lg text-sm font-semibold',
              'transition-colors duration-150',
              'focus:outline-none focus:ring-2 focus:ring-[hsl(var(--emergency-accent))]/50',
              'shadow-md',
              'hover:bg-[hsl(var(--emergency-accent))]/90',
              'active:scale-[0.98]'
            )}
          >
            Next Step
            <ChevronRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
