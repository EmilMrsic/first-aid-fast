'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import type { GuidanceResult, RequiredItem, Severity, TriageResult } from '@/types';
import { useGuidanceStore } from '@/stores/guidance-store';
import { useInventoryStore } from '@/stores/inventory-store';
import { VideoCard } from './video-card';
import { ItemImageCard } from './item-image-card';
import { GuidanceLoadingAnimation } from './guidance-loading';
import {
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Lightbulb,
  Package,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';

interface GuidanceStepsProps {
  guidance: GuidanceResult | null;
  triageResult?: TriageResult | null;
  isLoading?: boolean;
  onComplete: () => void;
  onStartOver: () => void;
  className?: string;
}

const SEVERITY_STYLES: Record<Severity, string> = {
  low: 'bg-green-500',
  moderate: 'bg-yellow-500',
  high: 'bg-orange-500',
  emergency: 'bg-red-500',
};

export function GuidanceSteps({
  guidance,
  triageResult,
  isLoading = false,
  onComplete,
  onStartOver,
  className,
}: GuidanceStepsProps) {
  const { currentStep, nextStep, prevStep, setCurrentStep } = useGuidanceStore();
  const { useItem } = useInventoryStore();
  const [usedItems, setUsedItems] = useState<Set<string>>(new Set());

  const totalSteps = guidance?.steps.length || 0;
  const step = guidance?.steps[currentStep];

  const handleMarkAsUsed = (item: RequiredItem) => {
    const itemKey = `${currentStep}-${item.name}`;
    if (usedItems.has(itemKey)) {
      return;
    }

    const inventoryItems = useInventoryStore.getState().items;
    const inventoryItem = inventoryItems.find(
      (i) => i.name.toLowerCase() === item.name.toLowerCase()
    );

    if (inventoryItem && item.quantity > 0) {
      useItem(inventoryItem.id, item.quantity);
      setUsedItems((prev) => new Set(prev).add(itemKey));
    }
  };

  const isItemUsed = (item: RequiredItem): boolean => {
    const itemKey = `${currentStep}-${item.name}`;
    return usedItems.has(itemKey);
  };

  const isLastStep = currentStep === totalSteps - 1;
  const isFirstStep = currentStep === 0;

  const progressPercent = totalSteps > 0 ? ((currentStep + 1) / totalSteps) * 100 : 0;

  if (isLoading) {
    return (
      <GuidanceLoadingAnimation
        triageResult={triageResult || null}
        isComplete={false}
        className={className}
      />
    );
  }

  if (!guidance || !step) {
    return null;
  }

  return (
    <div className={cn('w-full space-y-6', className)}>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">{guidance.injury_summary}</h2>
          <div
            className={cn(
              'px-3 py-1 rounded-full text-white text-sm font-medium',
              SEVERITY_STYLES[guidance.severity]
            )}
          >
            {guidance.severity.charAt(0).toUpperCase() + guidance.severity.slice(1)}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>
              Step {currentStep + 1} of {totalSteps}
            </span>
            <span>{Math.round(progressPercent)}% complete</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className="flex justify-center gap-2">
          {guidance.steps.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentStep(index)}
              className={cn(
                'w-3 h-3 rounded-full transition-all duration-200',
                index === currentStep
                  ? 'bg-primary scale-125'
                  : index < currentStep
                  ? 'bg-primary/60'
                  : 'bg-muted hover:bg-muted-foreground/30'
              )}
              aria-label={`Go to step ${index + 1}`}
            />
          ))}
        </div>
      </div>

      <div className="bg-card border-2 border-border rounded-2xl overflow-hidden">
        <div className="bg-primary/10 px-6 py-3 border-b border-border">
          <span className="text-lg font-semibold text-primary">
            Step {step.step_number}
          </span>
        </div>

        <div className="p-6 space-y-6">
          <p className="text-2xl leading-relaxed font-medium">{step.instruction}</p>

          {step.warning && (
            <div
              className={cn(
                'flex items-start gap-3 p-4 rounded-xl',
                'bg-amber-50 dark:bg-amber-950/30',
                'border border-amber-200 dark:border-amber-800'
              )}
            >
              <AlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <p className="text-amber-800 dark:text-amber-200 text-lg">
                {step.warning}
              </p>
            </div>
          )}

          {step.tip && (
            <div
              className={cn(
                'flex items-start gap-3 p-4 rounded-xl',
                'bg-blue-50 dark:bg-blue-950/30',
                'border border-blue-200 dark:border-blue-800'
              )}
            >
              <Lightbulb className="w-6 h-6 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
              <p className="text-blue-800 dark:text-blue-200">{step.tip}</p>
            </div>
          )}

          {step.required_items.length > 0 && (
            <div className="space-y-4">
              <h4 className="font-semibold text-lg flex items-center gap-2">
                <Package className="w-5 h-5" />
                Get These Items
                <span className="text-sm font-normal text-muted-foreground">
                  (tap for details)
                </span>
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {step.required_items.map((item, index) => (
                  <ItemImageCard
                    key={`${item.name}-${index}`}
                    item={item}
                    isUsed={isItemUsed(item)}
                    onMarkAsUsed={() => handleMarkAsUsed(item)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <button
          onClick={prevStep}
          disabled={isFirstStep}
          className={cn(
            'flex items-center gap-2 px-6 py-4',
            'rounded-xl text-lg font-medium',
            'transition-all duration-200',
            'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
            isFirstStep
              ? 'bg-muted text-muted-foreground cursor-not-allowed'
              : 'bg-secondary hover:bg-secondary/80 text-foreground'
          )}
        >
          <ChevronLeft className="w-6 h-6" />
          Previous
        </button>

        {isLastStep ? (
          <button
            onClick={onComplete}
            className={cn(
              'flex items-center gap-2 px-8 py-4',
              'bg-green-600 hover:bg-green-700 text-white',
              'rounded-xl text-lg font-semibold',
              'transition-all duration-200',
              'focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2',
              'shadow-lg hover:shadow-xl'
            )}
          >
            <CheckCircle2 className="w-6 h-6" />
            Complete
          </button>
        ) : (
          <button
            onClick={nextStep}
            className={cn(
              'flex items-center gap-2 px-8 py-4',
              'bg-primary hover:bg-primary/90 text-primary-foreground',
              'rounded-xl text-lg font-semibold',
              'transition-all duration-200',
              'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
              'shadow-lg hover:shadow-xl'
            )}
          >
            Next
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {guidance.warnings.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-semibold text-lg text-amber-600 dark:text-amber-400 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Important Warnings
          </h4>
          <div className="space-y-2">
            {guidance.warnings.map((warning, index) => (
              <p
                key={index}
                className="text-amber-700 dark:text-amber-300 pl-7"
              >
                {warning}
              </p>
            ))}
          </div>
        </div>
      )}

      {guidance.when_to_call_911.length > 0 && (
        <div
          className={cn(
            'p-5 rounded-xl',
            'bg-red-50 dark:bg-red-950/30',
            'border-2 border-red-200 dark:border-red-700'
          )}
        >
          <h4 className="font-semibold text-lg text-red-700 dark:text-red-300 mb-3">
            Call 911 if you notice:
          </h4>
          <ul className="space-y-2">
            {guidance.when_to_call_911.map((condition, index) => (
              <li
                key={index}
                className="flex items-start gap-2 text-red-600 dark:text-red-400"
              >
                <span className="text-red-500">-</span>
                {condition}
              </li>
            ))}
          </ul>
        </div>
      )}

      {guidance.video_suggestions.length > 0 && (
        <div className="space-y-4">
          <h4 className="font-semibold text-xl">Helpful Videos</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {guidance.video_suggestions.slice(0, 4).map((video, index) => (
              <VideoCard key={index} video={video} />
            ))}
          </div>
        </div>
      )}

      <div className="pt-4 border-t border-border">
        <button
          onClick={onStartOver}
          className={cn(
            'flex items-center justify-center gap-2 w-full py-3',
            'text-muted-foreground hover:text-foreground',
            'transition-colors duration-200'
          )}
        >
          <RotateCcw className="w-5 h-5" />
          Start Over with New Issue
        </button>
      </div>
    </div>
  );
}
