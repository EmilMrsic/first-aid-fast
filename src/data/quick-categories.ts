// ===========================================
// QUICK CATEGORIES FOR EMERGENCY MODE
// ===========================================
// Simplified 4-category entry for panicked users
// Maps to full 12-category system via "Something Else"

import type { SeverityHint } from '@/types';

export interface QuickCategory {
  id: string;
  label: string;
  icon: string;
  color: string;
  bgColor: string;
  // Maps to detailed injury category IDs
  mapsTo: string[];
  // Single critical yes/no question to determine severity
  criticalQuestion: {
    text: string;
    yesImplies: SeverityHint;
    noImplies: SeverityHint;
  };
  // Keywords AI should look for in voice input
  voiceKeywords: string[];
}

export const quickCategories: QuickCategory[] = [
  {
    id: 'bleeding',
    label: 'Bleeding',
    icon: 'Droplets',
    color: 'text-red-600',
    bgColor: 'bg-red-50 dark:bg-red-950/30',
    mapsTo: ['bleeding', 'bone_joint'],
    criticalQuestion: {
      text: 'Is the blood spurting or won\'t stop?',
      yesImplies: 'life_threatening',
      noImplies: 'moderate',
    },
    voiceKeywords: [
      'bleeding', 'blood', 'cut', 'wound', 'gash', 'slice',
      'laceration', 'scrape', 'stabbed', 'glass', 'knife',
    ],
  },
  {
    id: 'breathing',
    label: 'Breathing',
    icon: 'Wind',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50 dark:bg-blue-950/30',
    mapsTo: ['breathing', 'choking', 'allergic'],
    criticalQuestion: {
      text: 'Can they speak or cough?',
      yesImplies: 'moderate',
      noImplies: 'life_threatening',
    },
    voiceKeywords: [
      'breathing', 'choking', 'choke', 'can\'t breathe', 'asthma',
      'allergic', 'throat', 'swelling', 'blue', 'gasping', 'wheeze',
    ],
  },
  {
    id: 'unresponsive',
    label: 'Not Moving',
    icon: 'Activity',
    color: 'text-purple-600',
    bgColor: 'bg-purple-50 dark:bg-purple-950/30',
    mapsTo: ['unresponsive', 'chest_pain', 'head'],
    criticalQuestion: {
      text: 'Are they breathing?',
      yesImplies: 'severe',
      noImplies: 'life_threatening',
    },
    voiceKeywords: [
      'unconscious', 'not responding', 'passed out', 'fainted',
      'collapsed', 'not moving', 'seizure', 'heart attack', 'stroke',
      'chest pain', 'can\'t wake', 'unresponsive',
    ],
  },
  {
    id: 'other',
    label: 'Something Else',
    icon: 'HelpCircle',
    color: 'text-gray-600',
    bgColor: 'bg-gray-50 dark:bg-gray-950/30',
    mapsTo: ['burn', 'poisoning', 'bite_sting', 'eye', 'other'],
    criticalQuestion: {
      text: 'Does it feel like an emergency?',
      yesImplies: 'severe',
      noImplies: 'moderate',
    },
    voiceKeywords: [
      'burn', 'poison', 'bite', 'sting', 'eye', 'snake', 'spider',
      'chemical', 'swallowed', 'ate', 'drank', 'fire', 'hot',
    ],
  },
];

// Helper to find quick category from voice transcript
export function detectQuickCategoryFromVoice(transcript: string): QuickCategory | null {
  const lower = transcript.toLowerCase();

  for (const category of quickCategories) {
    for (const keyword of category.voiceKeywords) {
      if (lower.includes(keyword)) {
        return category;
      }
    }
  }

  return null;
}

// Helper to get quick category by ID
export function getQuickCategoryById(id: string): QuickCategory | undefined {
  return quickCategories.find((cat) => cat.id === id);
}
