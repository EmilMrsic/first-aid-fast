'use client';

import { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { useTriage } from '@/hooks/use-triage';
import { useGuidance } from '@/hooks/use-guidance';
import { useGuidanceStore } from '@/stores/guidance-store';
import { useAppModeStore } from '@/stores/app-mode-store';
import { EmergencyShell } from '@/components/layout/emergency-shell';
import { QuickStart } from '@/components/emergency/quick-start';
import { EmergencyStep } from '@/components/emergency/emergency-step';
import { GuidedTriageInput } from '@/components/triage/guided-triage-input';
import { GuidanceLoadingAnimation } from '@/components/guidance/guidance-loading';
import type { GuidedTriageInput as GuidedTriageInputType } from '@/types';
import {
  Phone,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  RotateCcw,
  AlertTriangle,
  Plus,
} from 'lucide-react';

// The different stages of the emergency flow
type Stage = 'input' | 'triage' | 'guidance' | 'complete';

// Input mode: quick (4 categories) or full (12 categories)
type InputMode = 'quick' | 'full';

export default function EmergencyPage() {
  const [stage, setStage] = useState<Stage>('input');
  const [inputMode, setInputMode] = useState<InputMode>('quick');

  const { autoReadEnabled, toggleAutoRead } = useAppModeStore();

  const {
    currentTriage,
    currentGuidance,
    currentStep,
    nextStep,
    prevStep,
    clearSession,
    completeSession,
    setCurrentStep,
  } = useGuidanceStore();

  const {
    triage,
    isLoading: isTriaging,
    result: triageResult,
    reset: resetTriage,
  } = useTriage({
    onSuccess: () => {
      // Skip triage display - go straight to guidance for faster help
      handleContinueToGuidance();
    },
  });

  const {
    getGuidance,
    isLoading: isLoadingGuidance,
    result: guidanceResult,
    reset: resetGuidance,
  } = useGuidance();

  // Handle triage submission from guided input
  const handleTriageSubmit = useCallback(async (input: GuidedTriageInputType) => {
    await triage(input);
  }, [triage]);

  // Handle continue to guidance - immediately show loading animation
  const handleContinueToGuidance = useCallback(async () => {
    const triageData = triageResult || currentTriage;
    if (triageData) {
      setStage('guidance');
      await getGuidance(triageData);
    }
  }, [triageResult, currentTriage, getGuidance]);

  // Handle completion
  const handleComplete = useCallback(() => {
    completeSession();
    setStage('complete');
  }, [completeSession]);

  // Handle start over
  const handleStartOver = useCallback(() => {
    clearSession();
    resetTriage();
    resetGuidance();
    setStage('input');
    setInputMode('quick');
    setCurrentStep(0);
  }, [clearSession, resetTriage, resetGuidance, setCurrentStep]);

  // Handle switching to full category view
  const handleShowFullCategories = useCallback(() => {
    setInputMode('full');
  }, []);

  // Handle switching back to quick mode
  const handleShowQuickMode = useCallback(() => {
    setInputMode('quick');
  }, []);

  // Handle back navigation
  const handleBack = useCallback(() => {
    if (stage === 'guidance' && currentStep === 0) {
      setStage('input');
    } else if (stage === 'complete') {
      handleStartOver();
    }
  }, [stage, currentStep, handleStartOver]);

  const activeGuidance = guidanceResult || currentGuidance;
  const totalSteps = activeGuidance?.steps.length || 0;
  const currentStepData = activeGuidance?.steps[currentStep];

  return (
    <EmergencyShell showFloating911={stage !== 'input'}>
      {/* Header - Clean, professional */}
      <header className="sticky top-0 z-40 bg-[hsl(var(--emergency-bg))]/95 backdrop-blur-sm border-b border-[hsl(var(--emergency-text-muted))]/10">
        <div className="max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            {/* Back Button - only when not on input */}
            {stage !== 'input' ? (
              <button
                onClick={handleBack}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 -ml-3',
                  'text-[hsl(var(--emergency-text-secondary))] hover:text-[hsl(var(--emergency-text))]',
                  'transition-colors duration-150',
                  'rounded-lg min-h-[44px]',
                  'focus:outline-none focus:ring-2 focus:ring-[hsl(var(--emergency-accent))]/50'
                )}
                aria-label="Go back"
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="font-medium text-sm">Back</span>
              </button>
            ) : (
              <div className="flex items-center gap-2.5">
                {/* Medical cross icon */}
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[hsl(var(--emergency-accent))]">
                  <Plus className="h-5 w-5 text-white" strokeWidth={2.5} />
                </div>
                <div className="flex flex-col">
                  <span className="font-display text-base font-semibold text-[hsl(var(--emergency-text))]">
                    First Aid Fast
                  </span>
                </div>
              </div>
            )}

            {/* 911 Quick Call */}
            <a
              href="tel:911"
              className={cn(
                'flex items-center gap-2 px-4 py-2.5',
                'bg-[hsl(var(--emergency-critical))]',
                'text-white',
                'rounded-lg font-semibold text-sm',
                'transition-colors duration-150',
                'shadow-md',
                'min-h-[44px]',
                'hover:bg-[hsl(var(--emergency-critical))]/90',
                'focus:outline-none focus:ring-2 focus:ring-[hsl(var(--emergency-critical))]/50',
                'active:scale-[0.98]'
              )}
            >
              <Phone className="h-4 w-4" strokeWidth={2} />
              <span>911</span>
            </a>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto py-6 pb-28">
        {/* Stage: Input */}
        {stage === 'input' && (
          <div className="space-y-8">
            {/* Hero Section */}
            <div className="text-center space-y-3 px-4">
              <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[hsl(var(--emergency-text))]">
                What happened?
              </h1>
              <p className="text-base text-[hsl(var(--emergency-text-secondary))] max-w-md mx-auto">
                {inputMode === 'quick'
                  ? 'Describe what happened or select an option below.'
                  : 'Select the type of emergency.'}
              </p>
            </div>

            {/* Quick Start (default) or Full Categories */}
            {inputMode === 'quick' ? (
              <QuickStart
                onSubmit={handleTriageSubmit}
                onShowFullCategories={handleShowFullCategories}
                isLoading={isTriaging}
              />
            ) : (
              <div className="space-y-4 px-4">
                {/* Back to quick mode */}
                <button
                  type="button"
                  onClick={handleShowQuickMode}
                  className="flex items-center gap-2 text-[hsl(var(--emergency-text-secondary))] hover:text-[hsl(var(--emergency-text))] transition-colors"
                >
                  <ChevronRight className="h-4 w-4 rotate-180" />
                  <span className="font-medium text-sm">Back to quick options</span>
                </button>

                {/* Full Guided Triage Input */}
                <div className="bg-[hsl(var(--emergency-bg-card))] rounded-lg p-5 border border-[hsl(var(--emergency-text-muted))]/10">
                  <GuidedTriageInput
                    onSubmit={handleTriageSubmit}
                    isLoading={isTriaging}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Stage: Guidance Loading */}
        {stage === 'guidance' && isLoadingGuidance && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
            <GuidanceLoadingAnimation
              triageResult={triageResult || currentTriage}
              isComplete={false}
            />
          </div>
        )}

        {/* Stage: Guidance Steps */}
        {stage === 'guidance' && !isLoadingGuidance && activeGuidance && currentStepData && (
          <div className="space-y-5">
            {/* Injury summary - compact header */}
            <div className="text-center px-4">
              <h2 className="font-display text-lg font-semibold text-[hsl(var(--emergency-text))]">
                {activeGuidance.injury_summary}
              </h2>
            </div>

            {/* Emergency Step Display */}
            <EmergencyStep
              step={currentStepData}
              totalSteps={totalSteps}
              currentStepIndex={currentStep}
              onNext={nextStep}
              onBack={prevStep}
              onComplete={handleComplete}
              isFirst={currentStep === 0}
              isLast={currentStep === totalSteps - 1}
              autoRead={autoReadEnabled}
              onToggleAutoRead={toggleAutoRead}
            />

            {/* Warnings section - collapsed by default */}
            {(activeGuidance.warnings.length > 0 || activeGuidance.when_to_call_911.length > 0) && (
              <details className="mx-4 bg-[hsl(var(--emergency-bg-card))] rounded-lg border border-[hsl(var(--emergency-warning))]/15">
                <summary className="flex items-center gap-2.5 p-4 cursor-pointer text-[hsl(var(--emergency-warning))] font-medium text-sm">
                  <AlertTriangle className="h-4 w-4" />
                  Important Warnings ({activeGuidance.warnings.length + activeGuidance.when_to_call_911.length})
                </summary>
                <div className="px-4 pb-4 space-y-3">
                  {activeGuidance.warnings.map((warning, index) => (
                    <p
                      key={index}
                      className="text-[hsl(var(--emergency-warning))]/80 pl-4 border-l-2 border-[hsl(var(--emergency-warning))]/25 text-sm"
                    >
                      {warning}
                    </p>
                  ))}
                  {activeGuidance.when_to_call_911.length > 0 && (
                    <div className="p-3 bg-[hsl(var(--emergency-critical))]/10 rounded-lg border border-[hsl(var(--emergency-critical))]/15">
                      <p className="font-semibold text-[hsl(var(--emergency-critical))] mb-2 text-sm">
                        Call 911 if:
                      </p>
                      <ul className="space-y-1">
                        {activeGuidance.when_to_call_911.map((condition, index) => (
                          <li
                            key={index}
                            className="text-[hsl(var(--emergency-critical))]/80 flex items-start gap-2 text-sm"
                          >
                            <span className="text-[hsl(var(--emergency-critical))] mt-1">•</span>
                            {condition}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </details>
            )}
          </div>
        )}

        {/* Stage: Complete */}
        {stage === 'complete' && (
          <div className="text-center space-y-8 py-10 px-4">
            {/* Success icon */}
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-xl bg-[hsl(var(--emergency-success))]/15">
              <CheckCircle2 className="h-10 w-10 text-[hsl(var(--emergency-success))]" />
            </div>

            {/* Success message */}
            <div className="space-y-2">
              <h1 className="font-display text-2xl font-semibold text-[hsl(var(--emergency-success))]">
                Well done
              </h1>
              <p className="text-base text-[hsl(var(--emergency-text-secondary))] max-w-md mx-auto">
                You handled that well. Monitor the situation and seek professional help if needed.
              </p>
            </div>

            {/* Primary action */}
            <button
              onClick={handleStartOver}
              className={cn(
                'px-6 py-3',
                'bg-[hsl(var(--emergency-accent))]',
                'text-white',
                'rounded-lg text-base font-semibold',
                'transition-colors duration-150',
                'focus:outline-none focus:ring-2 focus:ring-[hsl(var(--emergency-accent))]/50',
                'shadow-md',
                'hover:bg-[hsl(var(--emergency-accent))]/90',
                'active:scale-[0.98]'
              )}
            >
              New Emergency
            </button>

            {/* Follow-up Reminders */}
            <div className="mt-6 p-5 rounded-lg bg-[hsl(var(--emergency-bg-card))] border border-[hsl(var(--emergency-text-muted))]/10 text-left max-w-md mx-auto">
              <h3 className="font-display font-semibold mb-3 text-[hsl(var(--emergency-text))] text-sm">
                Follow-up Reminders
              </h3>
              <ul className="space-y-2">
                {[
                  'Watch for signs of infection or worsening',
                  'Change bandages regularly if applicable',
                  'Consider seeing a doctor for follow-up',
                  'Restock any used supplies soon',
                ].map((reminder, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-sm text-[hsl(var(--emergency-text-secondary))]"
                  >
                    <div className="flex h-4 w-4 items-center justify-center rounded-full bg-[hsl(var(--emergency-accent))]/15 shrink-0 mt-0.5">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        className="h-2.5 w-2.5 text-[hsl(var(--emergency-accent))]"
                      >
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                    {reminder}
                  </li>
                ))}
              </ul>
            </div>

            {/* Start over link */}
            <button
              onClick={handleStartOver}
              className="flex items-center justify-center gap-2 mx-auto py-2 px-4 text-[hsl(var(--emergency-text-muted))] hover:text-[hsl(var(--emergency-text-secondary))] transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              <span className="text-sm">Start Over</span>
            </button>
          </div>
        )}
      </main>
    </EmergencyShell>
  );
}
