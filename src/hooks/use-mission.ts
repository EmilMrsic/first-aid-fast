'use client';

import { useState, useCallback } from 'react';
import { useInventoryStore } from '@/stores/inventory-store';
import type { MissionProfile, MissionReadiness, MissionItem, ActivityType } from '@/types';
import { parsePartialJSON } from '@/lib/utils';

interface UseMissionOptions {
  onSuccess?: (result: MissionReadiness) => void;
  onError?: (error: Error) => void;
}

interface UseMissionReturn {
  analyze: (profile: Omit<MissionProfile, 'environment'>) => Promise<void>;
  result: MissionReadiness | null;
  isLoading: boolean;
  error: Error | null;
  reset: () => void;
}

export function useMission(options?: UseMissionOptions): UseMissionReturn {
  const [result, setResult] = useState<MissionReadiness | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const items = useInventoryStore((state) => state.items);

  const analyze = useCallback(async (profile: Omit<MissionProfile, 'environment'>) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      // Prepare inventory for API
      const inventory = items.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        category: item.category,
      }));

      const response = await fetch('/api/ai/mission', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          activity: profile.activity,
          duration: profile.duration,
          party_size: profile.party_size,
          custom_description: profile.custom_description,
          inventory,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to analyze mission readiness');
      }

      // Handle streaming response
      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No response body');
      }

      const decoder = new TextDecoder();
      let fullText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        fullText += chunk;
      }

      // Try to parse JSON from the response
      const jsonData = parsePartialJSON(fullText);

      if (!jsonData || typeof jsonData !== 'object') {
        throw new Error('Invalid response format');
      }

      const data = jsonData as {
        score?: number;
        ready_items?: string[];
        missing_items?: Array<{
          name: string;
          priority: 'required' | 'recommended' | 'optional';
          reason: string;
          estimated_price: number;
        }>;
        warnings?: string[];
        pro_tips?: string[];
        estimated_cost?: number;
      };

      // Map ready item names to actual inventory items
      const readyItemNames = data.ready_items || [];
      const readyItems = items.filter((item) =>
        readyItemNames.some(
          (name) =>
            item.name.toLowerCase().includes(name.toLowerCase()) ||
            name.toLowerCase().includes(item.name.toLowerCase())
        )
      );

      // Build the mission readiness result
      const missionResult: MissionReadiness = {
        mission: {
          ...profile,
          environment: getEnvironmentFromActivity(profile.activity as ActivityType),
        },
        score: data.score || 0,
        ready_items: readyItems,
        missing_items: (data.missing_items || []).map((item): MissionItem => ({
          name: item.name,
          priority: item.priority,
          reason: item.reason,
          estimated_price: item.estimated_price || 0,
        })),
        warnings: data.warnings || [],
        pro_tips: data.pro_tips || [],
        estimated_cost: data.estimated_cost || 0,
      };

      setResult(missionResult);
      options?.onSuccess?.(missionResult);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      options?.onError?.(error);
    } finally {
      setIsLoading(false);
    }
  }, [items, options]);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return {
    analyze,
    result,
    isLoading,
    error,
    reset,
  };
}

// Helper to get environment description from activity type
function getEnvironmentFromActivity(activity: ActivityType): string {
  const environments: Record<ActivityType, string> = {
    hiking: 'Outdoor trails, varying terrain',
    camping: 'Outdoor campsite, remote area',
    water_sports: 'Near water, potential for drowning',
    rock_climbing: 'Vertical terrain, high fall risk',
    kids_sports: 'Sports field or indoor facility',
    road_trip: 'Vehicle travel, roadside stops',
    international_travel: 'Foreign country, unfamiliar healthcare',
    workshop_diy: 'Indoor workshop, power tools',
    remote_backcountry: 'Remote wilderness, hours from help',
    general: 'Home or general outdoor activity',
  };

  return environments[activity] || 'General environment';
}
