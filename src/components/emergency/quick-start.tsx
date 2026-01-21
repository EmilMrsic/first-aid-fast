'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';
import {
  Mic,
  MicOff,
  Loader2,
  Phone,
  Droplets,
  Wind,
  Activity,
  HelpCircle,
  ChevronLeft,
} from 'lucide-react';
import type { GuidedTriageInput, SeverityHint } from '@/types';
import {
  quickCategories,
  detectQuickCategoryFromVoice,
  type QuickCategory,
} from '@/data/quick-categories';

// Icon mapping for quick categories
const iconMap: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  Droplets,
  Wind,
  Activity,
  HelpCircle,
};

// Category colors - clinical, clear
const categoryStyles: Record<string, { bg: string; border: string; text: string; icon: string }> = {
  bleeding: {
    bg: 'bg-[hsl(0_70%_50%/0.1)]',
    border: 'border-[hsl(0_70%_50%/0.2)]',
    text: 'text-[hsl(0_65%_55%)]',
    icon: 'text-[hsl(0_65%_55%)]',
  },
  breathing: {
    bg: 'bg-[hsl(210_80%_50%/0.1)]',
    border: 'border-[hsl(210_80%_50%/0.2)]',
    text: 'text-[hsl(210_75%_55%)]',
    icon: 'text-[hsl(210_75%_55%)]',
  },
  unresponsive: {
    bg: 'bg-[hsl(280_50%_50%/0.1)]',
    border: 'border-[hsl(280_50%_50%/0.2)]',
    text: 'text-[hsl(280_45%_60%)]',
    icon: 'text-[hsl(280_45%_60%)]',
  },
  other: {
    bg: 'bg-[hsl(var(--emergency-bg-card))]',
    border: 'border-[hsl(var(--emergency-text-muted)/0.15)]',
    text: 'text-[hsl(var(--emergency-text-secondary))]',
    icon: 'text-[hsl(var(--emergency-text-secondary))]',
  },
};

interface QuickStartProps {
  onSubmit: (input: GuidedTriageInput) => void;
  onShowFullCategories: () => void;
  isLoading?: boolean;
  disabled?: boolean;
  className?: string;
}

export function QuickStart({
  onSubmit,
  onShowFullCategories,
  isLoading = false,
  disabled = false,
  className,
}: QuickStartProps) {
  // Voice input state
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [transcript, setTranscript] = useState('');

  // Category selection state
  const [selectedCategory, setSelectedCategory] = useState<QuickCategory | null>(null);
  const [showCriticalQuestion, setShowCriticalQuestion] = useState(false);

  const recognitionRef = useRef<SpeechRecognition | null>(null);

  // Check for voice support on mount
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    setVoiceSupported(!!SpeechRecognition);
  }, []);

  // Initialize speech recognition
  const initSpeechRecognition = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError('Voice input is not supported in your browser');
      return null;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += result;
        } else {
          interimTranscript += result;
        }
      }

      if (interimTranscript) {
        setTranscript(interimTranscript);
      }

      if (finalTranscript) {
        setTranscript(finalTranscript);
        const detected = detectQuickCategoryFromVoice(finalTranscript);
        if (detected) {
          setSelectedCategory(detected);
          setShowCriticalQuestion(true);
        } else {
          onSubmit({ description: finalTranscript.trim() });
        }
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('Speech recognition error:', event.error);
      if (event.error !== 'aborted') {
        setVoiceError(`Voice error: ${event.error}`);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    return recognition;
  }, [onSubmit]);

  // Toggle voice input
  const toggleVoiceInput = useCallback(() => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      setVoiceError(null);
      setTranscript('');
      const recognition = initSpeechRecognition();
      if (recognition) {
        recognitionRef.current = recognition;
        recognition.start();
        setIsListening(true);
      }
    }
  }, [isListening, initSpeechRecognition]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  // Handle category button click
  const handleCategoryClick = (category: QuickCategory) => {
    if (category.id === 'other') {
      onShowFullCategories();
    } else {
      setSelectedCategory(category);
      setShowCriticalQuestion(true);
    }
  };

  // Handle critical question answer
  const handleCriticalAnswer = (isYes: boolean) => {
    if (!selectedCategory) return;

    const severityHint: SeverityHint = isYes
      ? selectedCategory.criticalQuestion.yesImplies
      : selectedCategory.criticalQuestion.noImplies;

    const category = selectedCategory.mapsTo[0];

    onSubmit({
      category,
      severity_hint: severityHint,
      description: transcript || undefined,
    });
  };

  // Handle skip
  const handleSkipToHelp = () => {
    if (selectedCategory) {
      onSubmit({
        category: selectedCategory.mapsTo[0],
        severity_hint: 'moderate',
        description: transcript || undefined,
      });
    }
  };

  // Reset selection
  const handleBack = () => {
    setSelectedCategory(null);
    setShowCriticalQuestion(false);
    setTranscript('');
  };

  // Render icon component
  const renderIcon = (iconName: string, className?: string, strokeWidth?: number) => {
    const IconComponent = iconMap[iconName];
    if (!IconComponent) return null;
    return <IconComponent className={className} strokeWidth={strokeWidth} />;
  };

  // Get category style
  const getCategoryStyle = (categoryId: string) => {
    return categoryStyles[categoryId] || categoryStyles.other;
  };

  // Critical question view
  if (showCriticalQuestion && selectedCategory) {
    const style = getCategoryStyle(selectedCategory.id);

    return (
      <div className={cn('w-full space-y-6 px-4', className)}>
        {/* Back button */}
        <button
          type="button"
          onClick={handleBack}
          className="flex items-center gap-2 text-[hsl(var(--emergency-text-secondary))] hover:text-[hsl(var(--emergency-text))] transition-colors"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="text-sm font-medium">Back</span>
        </button>

        {/* Critical question */}
        <div className="text-center space-y-5">
          {/* Category icon */}
          <div
            className={cn(
              'mx-auto flex h-20 w-20 items-center justify-center rounded-xl border',
              style.bg,
              style.border
            )}
          >
            {renderIcon(selectedCategory.icon, cn('h-10 w-10', style.icon), 1.5)}
          </div>

          {/* Question */}
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[hsl(var(--emergency-text))] leading-snug">
            {selectedCategory.criticalQuestion.text}
          </h2>

          {/* Transcript if available */}
          {transcript && (
            <p className="text-[hsl(var(--emergency-text-muted))] italic text-sm">
              &ldquo;{transcript}&rdquo;
            </p>
          )}
        </div>

        {/* Yes/No buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleCriticalAnswer(true)}
            disabled={isLoading || disabled}
            className={cn(
              'flex items-center justify-center py-5 px-5 rounded-lg',
              'text-lg font-semibold',
              'bg-[hsl(var(--emergency-critical)/0.1)] text-[hsl(var(--emergency-critical))]',
              'border border-[hsl(var(--emergency-critical)/0.2)]',
              'transition-colors duration-150',
              'hover:bg-[hsl(var(--emergency-critical)/0.15)]',
              'focus:outline-none focus:ring-2 focus:ring-[hsl(var(--emergency-critical))]/50',
              'active:scale-[0.98]',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'min-h-[64px]'
            )}
          >
            Yes
          </button>

          <button
            type="button"
            onClick={() => handleCriticalAnswer(false)}
            disabled={isLoading || disabled}
            className={cn(
              'flex items-center justify-center py-5 px-5 rounded-lg',
              'text-lg font-semibold',
              'bg-[hsl(var(--emergency-success)/0.1)] text-[hsl(var(--emergency-success))]',
              'border border-[hsl(var(--emergency-success)/0.2)]',
              'transition-colors duration-150',
              'hover:bg-[hsl(var(--emergency-success)/0.15)]',
              'focus:outline-none focus:ring-2 focus:ring-[hsl(var(--emergency-success))]/50',
              'active:scale-[0.98]',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'min-h-[64px]'
            )}
          >
            No
          </button>
        </div>

        {/* Skip option */}
        <button
          type="button"
          onClick={handleSkipToHelp}
          disabled={isLoading || disabled}
          className={cn(
            'w-full py-2.5 text-[hsl(var(--emergency-text-muted))]',
            'text-sm underline-offset-4 hover:underline hover:text-[hsl(var(--emergency-text-secondary))]',
            'transition-colors duration-150'
          )}
        >
          Skip - just show me what to do
        </button>
      </div>
    );
  }

  // Main quick start view
  return (
    <div className={cn('w-full space-y-8 px-4', className)}>
      {/* Voice input - primary CTA */}
      <div className="flex flex-col items-center space-y-4">
        {/* Large mic button */}
        <button
          type="button"
          onClick={toggleVoiceInput}
          disabled={isLoading || disabled || !voiceSupported}
          className={cn(
            'relative h-28 w-28 sm:h-32 sm:w-32 rounded-xl',
            'flex items-center justify-center',
            'transition-all duration-200',
            'focus:outline-none focus:ring-2 focus:ring-offset-2',
            isListening
              ? 'bg-[hsl(var(--emergency-critical))] text-white focus:ring-[hsl(var(--emergency-critical))]'
              : 'bg-[hsl(var(--emergency-accent)/0.1)] text-[hsl(var(--emergency-accent))] hover:bg-[hsl(var(--emergency-accent)/0.15)] focus:ring-[hsl(var(--emergency-accent))]',
            'disabled:opacity-50 disabled:cursor-not-allowed'
          )}
          aria-label={isListening ? 'Stop listening' : 'Tap and describe what happened'}
        >
          {isListening ? (
            <MicOff className="relative h-12 w-12 sm:h-14 sm:w-14" strokeWidth={1.5} />
          ) : isLoading ? (
            <Loader2 className="relative h-12 w-12 sm:h-14 sm:w-14 animate-spin" strokeWidth={1.5} />
          ) : (
            <Mic className="relative h-12 w-12 sm:h-14 sm:w-14" strokeWidth={1.5} />
          )}
        </button>

        {/* Instructions */}
        <div className="text-center space-y-1.5">
          {isListening ? (
            <>
              <p className="font-display text-base font-medium text-[hsl(var(--emergency-critical))]">
                Listening...
              </p>
              {transcript && (
                <p className="text-[hsl(var(--emergency-text-secondary))] text-sm max-w-xs mx-auto">
                  &ldquo;{transcript}&rdquo;
                </p>
              )}
            </>
          ) : (
            <>
              <p className="font-display text-base font-medium text-[hsl(var(--emergency-text))]">
                {voiceSupported ? 'Tap and describe what happened' : 'Select an option below'}
              </p>
              <p className="text-sm text-[hsl(var(--emergency-text-muted))]">
                or choose a quick option
              </p>
            </>
          )}
        </div>

        {voiceError && (
          <p className="text-sm text-[hsl(var(--emergency-warning))]">{voiceError}</p>
        )}
      </div>

      {/* Quick category buttons - 2x2 grid */}
      <div className="grid grid-cols-2 gap-3">
        {quickCategories.map((category) => {
          const style = getCategoryStyle(category.id);

          return (
            <button
              key={category.id}
              type="button"
              onClick={() => handleCategoryClick(category)}
              disabled={isLoading || disabled}
              className={cn(
                'flex flex-col items-center justify-center gap-2.5 p-5',
                'rounded-lg border',
                'transition-colors duration-150',
                'focus:outline-none focus:ring-2 focus:ring-[hsl(var(--emergency-accent))]/50',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                'min-h-[100px]',
                'active:scale-[0.98]',
                style.bg,
                style.border
              )}
            >
              {renderIcon(category.icon, cn('h-8 w-8', style.icon), 1.5)}
              <span className={cn('font-medium text-sm', style.text)}>
                {category.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* 911 quick call */}
      <a
        href="tel:911"
        className={cn(
          'flex items-center justify-center gap-2.5 w-full py-4',
          'bg-[hsl(var(--emergency-critical))]',
          'text-white',
          'rounded-lg font-semibold text-base',
          'transition-colors duration-150',
          'shadow-md',
          'hover:bg-[hsl(var(--emergency-critical))]/90',
          'focus:outline-none focus:ring-2 focus:ring-[hsl(var(--emergency-critical))]/50',
          'active:scale-[0.98]'
        )}
      >
        <Phone className="h-5 w-5" strokeWidth={2} />
        <span>Call 911</span>
      </a>

      {/* Reassurance message */}
      <div className="flex items-center justify-center gap-2 text-[hsl(var(--emergency-text-muted))]">
        <p className="text-sm">Take a deep breath. You&apos;re doing the right thing.</p>
      </div>
    </div>
  );
}
