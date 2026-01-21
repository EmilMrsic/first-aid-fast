'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';
import {
  Mic,
  MicOff,
  Send,
  Loader2,
  AlertCircle,
  Phone,
  ChevronDown,
  X,
  // Icons for categories
  Droplets,
  Flame,
  Wind,
  Bone,
  AlertTriangle,
  Brain,
  CircleSlash,
  HeartPulse,
  Skull,
  Bug,
  Eye,
  Activity,
  HelpCircle,
} from 'lucide-react';
import type { GuidedTriageInput, SeverityHint, PatientAgeGroup } from '@/types';
import {
  injuryCategories,
  severityLevels,
  patientAgeGroups,
  patientAgeReason,
  getCategoryById,
} from '@/data/injury-categories';

// Icon mapping for dynamic rendering
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Droplets,
  Flame,
  Wind,
  Bone,
  AlertTriangle,
  Brain,
  CircleSlash,
  HeartPulse,
  Skull,
  Bug,
  Eye,
  Activity,
  HelpCircle,
};

interface GuidedTriageInputProps {
  onSubmit: (input: GuidedTriageInput) => void;
  isLoading?: boolean;
  disabled?: boolean;
  className?: string;
}

export function GuidedTriageInput({
  onSubmit,
  isLoading = false,
  disabled = false,
  className,
}: GuidedTriageInputProps) {
  // Selection state
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSeverity, setSelectedSeverity] = useState<SeverityHint | null>(null);
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<PatientAgeGroup | null>(null);
  const [followUpAnswers, setFollowUpAnswers] = useState<Record<string, string>>({});
  const [description, setDescription] = useState('');

  // Voice input state
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [voiceSupported, setVoiceSupported] = useState(false);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const severitySectionRef = useRef<HTMLDivElement>(null);

  // Get selected category config
  const categoryConfig = selectedCategory ? getCategoryById(selectedCategory) : null;

  // Check for voice support on mount
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    setVoiceSupported(!!SpeechRecognition);
  }, []);

  // Auto-scroll to severity section when category is selected
  useEffect(() => {
    if (selectedCategory && severitySectionRef.current) {
      severitySectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [selectedCategory]);

  // Initialize speech recognition
  const initSpeechRecognition = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError('Voice input is not supported in your browser');
      return null;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        }
      }

      if (finalTranscript) {
        setDescription((prev) => prev + ' ' + finalTranscript.trim());
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('Speech recognition error:', event.error);
      setVoiceError(`Voice error: ${event.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    return recognition;
  }, []);

  // Toggle voice input
  const toggleVoiceInput = useCallback(() => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      setVoiceError(null);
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

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 150)}px`;
    }
  }, [description]);

  // Handle category selection
  const handleCategorySelect = (categoryId: string) => {
    if (selectedCategory === categoryId) {
      // Deselect
      setSelectedCategory(null);
      setSelectedSeverity(null);
      setSelectedAgeGroup(null);
      setFollowUpAnswers({});
    } else {
      setSelectedCategory(categoryId);
      setSelectedSeverity(null);
      setSelectedAgeGroup(null);
      setFollowUpAnswers({});
    }
  };

  // Handle follow-up answer
  const handleFollowUpAnswer = (questionId: string, answerId: string) => {
    setFollowUpAnswers((prev) => ({
      ...prev,
      [questionId]: answerId,
    }));
  };

  // Check if form can be submitted
  const canSubmit = (selectedCategory || description.trim()) && !isLoading && !disabled;

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    recognitionRef.current?.stop();

    const input: GuidedTriageInput = {
      category: selectedCategory || undefined,
      severity_hint: selectedSeverity || undefined,
      patient_age_group: selectedAgeGroup || undefined,
      additional_context: Object.keys(followUpAnswers).length > 0 ? followUpAnswers : undefined,
      description: description.trim() || undefined,
    };

    onSubmit(input);
  };

  // Clear all selections
  const handleClear = () => {
    setSelectedCategory(null);
    setSelectedSeverity(null);
    setSelectedAgeGroup(null);
    setFollowUpAnswers({});
    setDescription('');
  };

  // Render icon component
  const renderIcon = (iconName: string, className?: string) => {
    const IconComponent = iconMap[iconName];
    if (!IconComponent) return null;
    return <IconComponent className={className} />;
  };

  return (
    <div className={cn('w-full space-y-6', className)}>
      {/* Category Selection Grid */}
      <div className="space-y-3">
        <p className="text-lg font-medium text-center">
          What type of injury or emergency?
        </p>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-3">
          {injuryCategories.map((category) => {
            const isSelected = selectedCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => handleCategorySelect(category.id)}
                disabled={isLoading || disabled}
                className={cn(
                  'flex flex-col items-center justify-center gap-1.5 p-3 sm:p-4',
                  'rounded-xl text-sm sm:text-base font-medium',
                  'transition-all duration-200',
                  'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
                  'disabled:opacity-50 disabled:cursor-not-allowed',
                  'min-h-[80px] sm:min-h-[90px]',
                  isSelected
                    ? 'bg-primary text-primary-foreground ring-2 ring-primary shadow-lg'
                    : 'bg-secondary hover:bg-secondary/80 border-2 border-transparent hover:border-primary/20'
                )}
              >
                <span className={cn('transition-transform', isSelected && 'scale-110')}>
                  {renderIcon(category.icon, 'w-6 h-6 sm:w-7 sm:h-7')}
                </span>
                <span className="text-center leading-tight">{category.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Severity Selection - Shows when category is selected */}
      {selectedCategory && categoryConfig && (
        <div ref={severitySectionRef} className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="flex items-center justify-between">
            <p className="text-lg font-medium">How severe is it?</p>
            <button
              type="button"
              onClick={handleClear}
              className="text-muted-foreground hover:text-foreground text-sm flex items-center gap-1"
            >
              <X className="w-4 h-4" />
              Clear
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {severityLevels.map((severity) => {
              const isSelected = selectedSeverity === severity.id;
              const isLifeThreatening = severity.id === 'life_threatening';
              return (
                <button
                  key={severity.id}
                  type="button"
                  onClick={() => setSelectedSeverity(severity.id)}
                  disabled={isLoading || disabled}
                  className={cn(
                    'flex flex-col items-start gap-1 p-3 sm:p-4',
                    'rounded-xl text-left',
                    'transition-all duration-200',
                    'focus:outline-none focus:ring-2 focus:ring-offset-2',
                    'disabled:opacity-50 disabled:cursor-not-allowed',
                    isSelected
                      ? cn(severity.bgColor, severity.borderColor, 'border-2 ring-2', severity.color)
                      : cn('bg-muted/50 hover:bg-muted border-2 border-transparent'),
                    isLifeThreatening && !isSelected && 'hover:border-red-300',
                    isLifeThreatening && 'focus:ring-red-500'
                  )}
                >
                  <span className={cn('font-semibold text-base', isSelected ? severity.color : '')}>
                    {severity.label}
                  </span>
                  <span className={cn('text-xs sm:text-sm', isSelected ? severity.color : 'text-muted-foreground')}>
                    {categoryConfig.severityDescriptions[severity.id]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 911 Warning for life-threatening */}
          {selectedSeverity === 'life_threatening' && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-950/50 border-2 border-red-300 dark:border-red-700 animate-in fade-in duration-200">
              <div className="p-2 bg-red-500 rounded-full text-white shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="font-semibold text-red-800 dark:text-red-200">
                  Consider calling 911 now
                </p>
                <p className="text-sm text-red-700 dark:text-red-300">
                  Continue below for guidance while waiting for help
                </p>
              </div>
              <a
                href="tel:911"
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold text-sm transition-colors shrink-0"
              >
                Call 911
              </a>
            </div>
          )}
        </div>
      )}

      {/* Patient Age Group - Shows for relevant categories */}
      {selectedCategory && categoryConfig?.requiresPatientAge && (
        <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
          <div>
            <p className="text-lg font-medium">Who is injured?</p>
            <p className="text-sm text-muted-foreground mt-1">
              {patientAgeReason}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {patientAgeGroups.map((ageGroup) => {
              const isSelected = selectedAgeGroup === ageGroup.id;
              return (
                <button
                  key={ageGroup.id}
                  type="button"
                  onClick={() => setSelectedAgeGroup(isSelected ? null : ageGroup.id)}
                  disabled={isLoading || disabled}
                  className={cn(
                    'flex flex-col items-center gap-0.5 px-5 py-3',
                    'rounded-xl font-medium',
                    'transition-all duration-200',
                    'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
                    'disabled:opacity-50 disabled:cursor-not-allowed',
                    isSelected
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary hover:bg-secondary/80'
                  )}
                >
                  <span>{ageGroup.label}</span>
                  <span className={cn('text-xs', isSelected ? 'text-primary-foreground/80' : 'text-muted-foreground')}>
                    {ageGroup.description}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setSelectedAgeGroup(null)}
              disabled={isLoading || disabled}
              className={cn(
                'px-4 py-3 rounded-xl text-sm',
                'text-muted-foreground hover:text-foreground',
                'transition-colors duration-200'
              )}
            >
              Skip
            </button>
          </div>
        </div>
      )}

      {/* Follow-up Questions - Shows for categories with questions */}
      {selectedCategory && categoryConfig?.followUpQuestions && categoryConfig.followUpQuestions.length > 0 && (
        <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
          {categoryConfig.followUpQuestions.map((question) => (
            <div key={question.id} className="space-y-2">
              <div>
                <p className="font-medium">{question.question}</p>
                <p className="text-sm text-muted-foreground">{question.reason}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {question.options.map((option) => {
                  const isSelected = followUpAnswers[question.id] === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => handleFollowUpAnswer(question.id, option.id)}
                      disabled={isLoading || disabled}
                      className={cn(
                        'px-4 py-2 rounded-lg text-sm font-medium',
                        'transition-all duration-200',
                        'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
                        'disabled:opacity-50 disabled:cursor-not-allowed',
                        isSelected
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-secondary hover:bg-secondary/80'
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    const newAnswers = { ...followUpAnswers };
                    delete newAnswers[question.id];
                    setFollowUpAnswers(newAnswers);
                  }}
                  disabled={isLoading || disabled}
                  className="px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Skip
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Divider */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="bg-background px-4 text-muted-foreground">
            Or describe what happened
          </span>
        </div>
      </div>

      {/* Freeform Text Input */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <textarea
            ref={textareaRef}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add more details about the situation..."
            disabled={isLoading || disabled}
            className={cn(
              'w-full min-h-[100px] p-4 pr-12',
              'text-base leading-relaxed',
              'bg-card border-2 border-input',
              'rounded-xl resize-none',
              'placeholder:text-muted-foreground/60',
              'focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'transition-all duration-200',
              isListening && 'border-red-500 ring-2 ring-red-200'
            )}
            aria-label="Describe the injury or emergency"
          />

          {/* Voice Input Button */}
          {voiceSupported && (
            <button
              type="button"
              onClick={toggleVoiceInput}
              disabled={isLoading || disabled}
              className={cn(
                'absolute right-3 top-3',
                'p-2.5 rounded-lg',
                'transition-all duration-200',
                'focus:outline-none focus:ring-2 focus:ring-primary',
                isListening
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'bg-secondary hover:bg-secondary/80 text-foreground'
              )}
              aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
            >
              {isListening ? (
                <MicOff className="w-5 h-5" />
              ) : (
                <Mic className="w-5 h-5" />
              )}
            </button>
          )}
        </div>

        {/* Voice Status / Error */}
        {isListening && (
          <div className="flex items-center justify-center gap-2 text-red-600 animate-pulse">
            <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-ping" />
            <span className="text-sm font-medium">Listening... Speak clearly</span>
          </div>
        )}

        {voiceError && (
          <div className="flex items-center justify-center gap-2 text-amber-600">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm">{voiceError}</span>
          </div>
        )}

        {/* Selection Summary */}
        {selectedCategory && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted-foreground">Selected:</span>
            <span className="px-2.5 py-1 bg-primary/10 text-primary rounded-lg font-medium">
              {categoryConfig?.label}
            </span>
            {selectedSeverity && (
              <span className={cn(
                'px-2.5 py-1 rounded-lg font-medium',
                severityLevels.find(s => s.id === selectedSeverity)?.bgColor,
                severityLevels.find(s => s.id === selectedSeverity)?.color
              )}>
                {severityLevels.find(s => s.id === selectedSeverity)?.label}
              </span>
            )}
            {selectedAgeGroup && (
              <span className="px-2.5 py-1 bg-secondary text-secondary-foreground rounded-lg">
                {patientAgeGroups.find(a => a.id === selectedAgeGroup)?.label}
              </span>
            )}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!canSubmit}
          className={cn(
            'w-full py-4 px-8',
            'bg-primary hover:bg-primary/90 text-primary-foreground',
            'rounded-xl text-lg font-semibold',
            'flex items-center justify-center gap-3',
            'transition-all duration-200',
            'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'shadow-lg hover:shadow-xl'
          )}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              <span>Get Help</span>
            </>
          )}
        </button>
      </form>

      {/* Helper Text */}
      <p className="text-center text-sm text-muted-foreground">
        Select a category above or describe the situation.
        <br />
        The more details, the better guidance we can provide.
      </p>
    </div>
  );
}
