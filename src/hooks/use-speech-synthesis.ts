'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

interface SpeechOptions {
  rate?: number;
  pitch?: number;
  volume?: number;
  voice?: SpeechSynthesisVoice | null;
}

interface UseSpeechSynthesisReturn {
  speak: (text: string, options?: SpeechOptions) => void;
  stop: () => void;
  pause: () => void;
  resume: () => void;
  isSpeaking: boolean;
  isPaused: boolean;
  isSupported: boolean;
  voices: SpeechSynthesisVoice[];
}

const DEFAULT_OPTIONS: SpeechOptions = {
  rate: 0.85,  // Slightly slower for calm, clear delivery
  pitch: 1,
  volume: 1,
  voice: null,
};

export function useSpeechSynthesis(): UseSpeechSynthesisReturn {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Check for support and load voices
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const supported = 'speechSynthesis' in window;
    setIsSupported(supported);

    if (!supported) return;

    // Get voices - they may load asynchronously
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
    };

    // Load immediately if available
    loadVoices();

    // Also listen for voice list changes
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);

    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    };
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speak = useCallback((text: string, options: SpeechOptions = {}) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      console.warn('Speech synthesis not supported');
      return;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const mergedOptions = { ...DEFAULT_OPTIONS, ...options };

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = mergedOptions.rate!;
    utterance.pitch = mergedOptions.pitch!;
    utterance.volume = mergedOptions.volume!;

    // Try to find a good English voice
    if (mergedOptions.voice) {
      utterance.voice = mergedOptions.voice;
    } else {
      const englishVoices = voices.filter(v =>
        v.lang.startsWith('en') && v.localService
      );
      if (englishVoices.length > 0) {
        utterance.voice = englishVoices[0];
      }
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
      setIsPaused(false);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event.error);
      setIsSpeaking(false);
      setIsPaused(false);
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [voices]);

  const stop = useCallback(() => {
    if (typeof window === 'undefined') return;
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
  }, []);

  const pause = useCallback(() => {
    if (typeof window === 'undefined') return;
    window.speechSynthesis?.pause();
    setIsPaused(true);
  }, []);

  const resume = useCallback(() => {
    if (typeof window === 'undefined') return;
    window.speechSynthesis?.resume();
    setIsPaused(false);
  }, []);

  return {
    speak,
    stop,
    pause,
    resume,
    isSpeaking,
    isPaused,
    isSupported,
    voices,
  };
}

// Helper to get a preferred voice for emergencies (calm, clear English)
export function getPreferredVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  // Prefer local voices (faster, more reliable)
  const localEnglishVoices = voices.filter(v =>
    v.lang.startsWith('en') && v.localService
  );

  if (localEnglishVoices.length > 0) {
    // Try to find specific high-quality voices
    const preferredNames = ['Samantha', 'Karen', 'Daniel', 'Alex'];
    for (const name of preferredNames) {
      const found = localEnglishVoices.find(v =>
        v.name.toLowerCase().includes(name.toLowerCase())
      );
      if (found) return found;
    }
    return localEnglishVoices[0];
  }

  // Fallback to any English voice
  const anyEnglish = voices.find(v => v.lang.startsWith('en'));
  return anyEnglish || null;
}
