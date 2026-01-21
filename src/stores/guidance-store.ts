import { create } from 'zustand';
import type { TriageResult, GuidanceResult, GuidanceStep } from '@/types';

interface GuidanceState {
  // Current session
  currentTriage: TriageResult | null;
  currentGuidance: GuidanceResult | null;
  currentStep: number;

  // History
  incidentHistory: Array<{
    id: string;
    triage: TriageResult;
    guidance: GuidanceResult;
    completedAt: string;
  }>;

  // Loading states
  isTriaging: boolean;
  isLoadingGuidance: boolean;

  // Actions
  setTriage: (triage: TriageResult) => void;
  setGuidance: (guidance: GuidanceResult) => void;
  setCurrentStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  completeSession: () => void;
  clearSession: () => void;
  setTriaging: (loading: boolean) => void;
  setLoadingGuidance: (loading: boolean) => void;
}

export const useGuidanceStore = create<GuidanceState>((set, get) => ({
  currentTriage: null,
  currentGuidance: null,
  currentStep: 0,
  incidentHistory: [],
  isTriaging: false,
  isLoadingGuidance: false,

  setTriage: (triage) => set({ currentTriage: triage }),

  setGuidance: (guidance) => set({ currentGuidance: guidance, currentStep: 0 }),

  setCurrentStep: (step) => set({ currentStep: step }),

  nextStep: () => {
    const { currentGuidance, currentStep } = get();
    if (currentGuidance && currentStep < currentGuidance.steps.length - 1) {
      set({ currentStep: currentStep + 1 });
    }
  },

  prevStep: () => {
    const { currentStep } = get();
    if (currentStep > 0) {
      set({ currentStep: currentStep - 1 });
    }
  },

  completeSession: () => {
    const { currentTriage, currentGuidance, incidentHistory } = get();
    if (currentTriage && currentGuidance) {
      set({
        incidentHistory: [
          ...incidentHistory,
          {
            id: `incident-${Date.now()}`,
            triage: currentTriage,
            guidance: currentGuidance,
            completedAt: new Date().toISOString(),
          },
        ],
        currentTriage: null,
        currentGuidance: null,
        currentStep: 0,
      });
    }
  },

  clearSession: () => set({
    currentTriage: null,
    currentGuidance: null,
    currentStep: 0,
  }),

  setTriaging: (loading) => set({ isTriaging: loading }),

  setLoadingGuidance: (loading) => set({ isLoadingGuidance: loading }),
}));
