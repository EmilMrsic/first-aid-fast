import { create } from 'zustand';

type AppMode = 'prep' | 'emergency';

interface AppModeState {
  // Current mode
  mode: AppMode;
  emergencyActivatedAt: Date | null;

  // Voice settings
  voiceOutputEnabled: boolean;
  autoReadEnabled: boolean;

  // Actions
  setMode: (mode: AppMode) => void;
  activateEmergency: () => void;
  exitEmergency: () => void;
  toggleVoiceOutput: () => void;
  toggleAutoRead: () => void;
}

export const useAppModeStore = create<AppModeState>((set) => ({
  mode: 'prep',
  emergencyActivatedAt: null,
  voiceOutputEnabled: true,
  autoReadEnabled: false,

  setMode: (mode) => set({
    mode,
    emergencyActivatedAt: mode === 'emergency' ? new Date() : null,
  }),

  activateEmergency: () => set({
    mode: 'emergency',
    emergencyActivatedAt: new Date(),
  }),

  exitEmergency: () => set({
    mode: 'prep',
    emergencyActivatedAt: null,
  }),

  toggleVoiceOutput: () => set((state) => ({
    voiceOutputEnabled: !state.voiceOutputEnabled,
  })),

  toggleAutoRead: () => set((state) => ({
    autoReadEnabled: !state.autoReadEnabled,
  })),
}));
