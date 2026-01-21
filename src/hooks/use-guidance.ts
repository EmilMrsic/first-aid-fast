'use client';

import { useState, useCallback } from 'react';
import type { TriageResult, GuidanceResult, InventoryItem, RequiredItem } from '@/types';
import { useGuidanceStore } from '@/stores/guidance-store';
import { useInventoryStore } from '@/stores/inventory-store';
import { getItemImageInfo } from '@/data/item-images';

interface UseGuidanceOptions {
  onSuccess?: (result: GuidanceResult) => void;
  onError?: (error: Error) => void;
}

interface UseGuidanceReturn {
  getGuidance: (triage: TriageResult) => Promise<GuidanceResult | null>;
  isLoading: boolean;
  error: string | null;
  streamedText: string;
  result: GuidanceResult | null;
  reset: () => void;
}

function enrichItemsWithImages(items: RequiredItem[], inventoryItems: InventoryItem[]): RequiredItem[] {
  return items.map((item) => {
    const inventoryItem = inventoryItems.find(
      (inv) => inv.name.toLowerCase() === item.name.toLowerCase()
    );

    if (inventoryItem?.image_url) {
      return {
        ...item,
        image_url: inventoryItem.image_url,
        description: item.description || undefined,
      };
    }

    const imageInfo = getItemImageInfo(item.name);
    return {
      ...item,
      image_url: imageInfo?.image_url || null,
      description: imageInfo?.description || undefined,
    };
  });
}

function enrichGuidanceWithImages(
  guidance: GuidanceResult,
  inventoryItems: InventoryItem[]
): GuidanceResult {
  return {
    ...guidance,
    steps: guidance.steps.map((step) => ({
      ...step,
      required_items: enrichItemsWithImages(step.required_items, inventoryItems),
    })),
  };
}

export function useGuidance(options?: UseGuidanceOptions): UseGuidanceReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [streamedText, setStreamedText] = useState('');
  const [result, setResult] = useState<GuidanceResult | null>(null);

  const { setGuidance, setLoadingGuidance } = useGuidanceStore();
  const { items } = useInventoryStore();

  const reset = useCallback(() => {
    setIsLoading(false);
    setError(null);
    setStreamedText('');
    setResult(null);
  }, []);

  const getGuidance = useCallback(async (triage: TriageResult): Promise<GuidanceResult | null> => {
    setIsLoading(true);
    setLoadingGuidance(true);
    setError(null);
    setStreamedText('');
    setResult(null);

    const inventoryPayload = items.map((item: InventoryItem) => ({
      name: item.name,
      quantity: item.quantity,
      category: item.category,
    }));

    try {
      const response = await fetch('/api/ai/guidance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          triage,
          inventory: inventoryPayload,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get guidance response');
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

      const jsonMatch = fullText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Could not parse guidance result');
      }

      const rawGuidance: GuidanceResult = JSON.parse(jsonMatch[0]);
      const guidanceResult = enrichGuidanceWithImages(rawGuidance, items);

      setResult(guidanceResult);
      setGuidance(guidanceResult);

      options?.onSuccess?.(guidanceResult);

      return guidanceResult;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(errorMessage);
      options?.onError?.(err instanceof Error ? err : new Error(errorMessage));
      return null;
    } finally {
      setIsLoading(false);
      setLoadingGuidance(false);
    }
  }, [items, setGuidance, setLoadingGuidance, options]);

  return {
    getGuidance,
    isLoading,
    error,
    streamedText,
    result,
    reset,
  };
}
