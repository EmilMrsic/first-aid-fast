'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Mic, MicOff, Send, Loader2, AlertCircle } from 'lucide-react';

interface TriageInputProps {
  onSubmit: (description: string) => void;
  isLoading?: boolean;
  disabled?: boolean;
  className?: string;
}

// Common emergency issues for quick selection
const QUICK_ISSUES = [
  { label: 'Cut', value: 'I have a cut that is bleeding', icon: '🩹' },
  { label: 'Burn', value: 'I have a burn injury', icon: '🔥' },
  { label: 'Sprain', value: 'I have a sprain or twisted joint', icon: '🦶' },
  { label: 'Breathing', value: 'I am having difficulty breathing', icon: '💨' },
  { label: 'Allergic', value: 'I am having an allergic reaction', icon: '⚠️' },
];

export function TriageInput({
  onSubmit,
  isLoading = false,
  disabled = false,
  className,
}: TriageInputProps) {
  const [description, setDescription] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [voiceSupported, setVoiceSupported] = useState(false);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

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
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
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
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
    }
  }, [description]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (description.trim() && !isLoading && !disabled) {
      recognitionRef.current?.stop();
      onSubmit(description.trim());
    }
  };

  const handleQuickSelect = (value: string) => {
    setDescription(value);
    // Auto-focus the textarea after quick select
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Submit on Enter (without Shift)
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className={cn('w-full space-y-6', className)}>
      {/* Quick Select Buttons */}
      <div className="space-y-3">
        <p className="text-lg font-medium text-muted-foreground text-center">
          Quick select or describe below
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          {QUICK_ISSUES.map((issue) => (
            <button
              key={issue.label}
              type="button"
              onClick={() => handleQuickSelect(issue.value)}
              disabled={isLoading || disabled}
              className={cn(
                'flex items-center gap-2 px-5 py-3',
                'bg-secondary hover:bg-secondary/80',
                'border-2 border-transparent hover:border-primary/20',
                'rounded-xl text-lg font-medium',
                'transition-all duration-200',
                'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                'min-w-[120px]'
              )}
            >
              <span className="text-xl" role="img" aria-hidden="true">
                {issue.icon}
              </span>
              <span>{issue.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Input Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <textarea
            ref={textareaRef}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="What happened? Describe the injury..."
            disabled={isLoading || disabled}
            className={cn(
              'w-full min-h-[140px] p-5 pr-14',
              'text-xl leading-relaxed',
              'bg-card border-2 border-input',
              'rounded-2xl resize-none',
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
                'absolute right-4 top-4',
                'p-3 rounded-xl',
                'transition-all duration-200',
                'focus:outline-none focus:ring-2 focus:ring-primary',
                isListening
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'bg-secondary hover:bg-secondary/80 text-foreground'
              )}
              aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
            >
              {isListening ? (
                <MicOff className="w-6 h-6" />
              ) : (
                <Mic className="w-6 h-6" />
              )}
            </button>
          )}
        </div>

        {/* Voice Status / Error */}
        {isListening && (
          <div className="flex items-center justify-center gap-2 text-red-600 animate-pulse">
            <div className="w-3 h-3 bg-red-500 rounded-full animate-ping" />
            <span className="text-lg font-medium">Listening... Speak clearly</span>
          </div>
        )}

        {voiceError && (
          <div className="flex items-center justify-center gap-2 text-amber-600">
            <AlertCircle className="w-5 h-5" />
            <span>{voiceError}</span>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!description.trim() || isLoading || disabled}
          className={cn(
            'w-full py-5 px-8',
            'bg-primary hover:bg-primary/90 text-primary-foreground',
            'rounded-2xl text-xl font-semibold',
            'flex items-center justify-center gap-3',
            'transition-all duration-200',
            'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'shadow-lg hover:shadow-xl'
          )}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin" />
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <Send className="w-6 h-6" />
              <span>Get Help</span>
            </>
          )}
        </button>
      </form>

      {/* Helper Text */}
      <p className="text-center text-muted-foreground">
        Be specific about location, severity, and any symptoms.
        <br />
        <span className="text-sm">Press Enter to submit, Shift+Enter for new line</span>
      </p>
    </div>
  );
}

