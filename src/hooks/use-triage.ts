'use client';

import { useState, useCallback } from 'react';
import type { TriageResult, GuidedTriageInput } from '@/types';
import { useGuidanceStore } from '@/stores/guidance-store';

interface UseTriageOptions {
  onSuccess?: (result: TriageResult) => void;
  onError?: (error: Error) => void;
}

// Accept either a string (legacy) or GuidedTriageInput (new structured input)
type TriageInput = string | GuidedTriageInput;

interface UseTriageReturn {
  triage: (input: TriageInput) => Promise<TriageResult | null>;
  isLoading: boolean;
  error: string | null;
  streamedText: string;
  result: TriageResult | null;
  reset: () => void;
}

export function useTriage(options?: UseTriageOptions): UseTriageReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [streamedText, setStreamedText] = useState('');
  const [result, setResult] = useState<TriageResult | null>(null);

  const { setTriage, setTriaging } = useGuidanceStore();

  const reset = useCallback(() => {
    setIsLoading(false);
    setError(null);
    setStreamedText('');
    setResult(null);
  }, []);

  const triage = useCallback(async (input: TriageInput): Promise<TriageResult | null> => {
    setIsLoading(true);
    setTriaging(true);
    setError(null);
    setStreamedText('');
    setResult(null);

    // Convert string input to GuidedTriageInput for backward compatibility
    const payload: GuidedTriageInput = typeof input === 'string'
      ? { description: input }
      : input;

    try {
      const response = await fetch('/api/ai/triage', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Failed to get triage response');
      }

      if (!response.body) {
        throw new Error('No response body');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = '';

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        fullText += chunk;
        setStreamedText(fullText);
      }

      // Parse the complete JSON response
      // Find the JSON object in the response
      const jsonMatch = fullText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Could not parse triage result');
      }

      const triageResult: TriageResult = JSON.parse(jsonMatch[0]);

      setResult(triageResult);
      setTriage(triageResult);

      options?.onSuccess?.(triageResult);

      return triageResult;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      options?.onError?.(err instanceof Error ? err : new Error(errorMessage));
      return null;
    } finally {
      setIsLoading(false);
      setTriaging(false);
    }
  }, [setTriage, setTriaging, options]);

  return {
    triage,
    isLoading,
    error,
    streamedText,
    result,
    reset,
  };
}
