// ===========================================
// INJURY CATEGORIES FOR GUIDED TRIAGE
// ===========================================
// Configuration for the guided triage flow UI

import type { InjuryCategory, SeverityHint, FollowUpQuestion } from '@/types';

// Severity level configuration for UI
export const severityLevels: {
  id: SeverityHint;
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
  description: string;
}[] = [
  {
    id: 'mild',
    label: 'Mild',
    color: 'text-green-700 dark:text-green-300',
    bgColor: 'bg-green-100 dark:bg-green-900/30',
    borderColor: 'border-green-300 dark:border-green-700',
    description: 'Minor discomfort, manageable at home',
  },
  {
    id: 'moderate',
    label: 'Moderate',
    color: 'text-yellow-700 dark:text-yellow-300',
    bgColor: 'bg-yellow-100 dark:bg-yellow-900/30',
    borderColor: 'border-yellow-300 dark:border-yellow-700',
    description: 'Needs attention but not immediately life-threatening',
  },
  {
    id: 'severe',
    label: 'Severe',
    color: 'text-orange-700 dark:text-orange-300',
    bgColor: 'bg-orange-100 dark:bg-orange-900/30',
    borderColor: 'border-orange-300 dark:border-orange-700',
    description: 'Significant injury requiring prompt care',
  },
  {
    id: 'life_threatening',
    label: 'Life-Threatening',
    color: 'text-red-700 dark:text-red-300',
    bgColor: 'bg-red-100 dark:bg-red-900/30',
    borderColor: 'border-red-400 dark:border-red-600',
    description: 'Call 911 immediately',
  },
];

// Common follow-up questions
const consciousnessQuestion: FollowUpQuestion = {
  id: 'conscious',
  question: 'Is the person conscious and responsive?',
  reason: 'We ask because unconscious patients need different immediate care',
  options: [
    { id: 'yes', label: 'Yes, conscious' },
    { id: 'no', label: 'No, unconscious' },
    { id: 'confused', label: 'Confused/drowsy' },
  ],
};

const breathingQuestion: FollowUpQuestion = {
  id: 'breathing',
  question: 'Is the person breathing normally?',
  reason: 'We ask because breathing difficulty changes the urgency and approach',
  options: [
    { id: 'normal', label: 'Yes, breathing normally' },
    { id: 'difficulty', label: 'Difficulty breathing' },
    { id: 'not_breathing', label: 'Not breathing' },
  ],
};

const bleedingAmountQuestion: FollowUpQuestion = {
  id: 'bleeding_amount',
  question: 'How much bleeding is there?',
  reason: 'We ask because heavy bleeding requires different immediate action',
  options: [
    { id: 'minor', label: 'Minor/oozing' },
    { id: 'steady', label: 'Steady flow' },
    { id: 'heavy', label: 'Heavy/spurting' },
  ],
};

// Main injury categories
export const injuryCategories: InjuryCategory[] = [
  {
    id: 'bleeding',
    label: 'Bleeding / Cut',
    icon: 'Droplets',
    requiresPatientAge: false,
    severityDescriptions: {
      mild: 'Small cut, scrape, or minor bleeding that has mostly stopped',
      moderate: 'Cut that keeps bleeding, may need stitches',
      severe: 'Deep wound, won\'t stop bleeding with pressure',
      life_threatening: 'Spurting blood, very large wound, or major blood loss',
    },
    followUpQuestions: [bleedingAmountQuestion],
  },
  {
    id: 'burn',
    label: 'Burn',
    icon: 'Flame',
    requiresPatientAge: true,
    severityDescriptions: {
      mild: 'Red skin, minor pain, small area affected',
      moderate: 'Blisters forming, larger area, significant pain',
      severe: 'Large blistered area, white/charred skin',
      life_threatening: 'Burns to face/airway, very large area, or electrical burn',
    },
  },
  {
    id: 'breathing',
    label: 'Breathing Problem',
    icon: 'Wind',
    requiresPatientAge: true,
    severityDescriptions: {
      mild: 'Slightly short of breath, mild wheezing',
      moderate: 'Noticeable difficulty breathing, can still speak',
      severe: 'Struggling to breathe, can only say a few words',
      life_threatening: 'Cannot breathe, turning blue, or unconscious',
    },
    followUpQuestions: [breathingQuestion, consciousnessQuestion],
  },
  {
    id: 'bone_joint',
    label: 'Bone / Joint',
    icon: 'Bone',
    requiresPatientAge: false,
    severityDescriptions: {
      mild: 'Minor sprain, twisted joint, mild swelling',
      moderate: 'Significant pain/swelling, difficulty moving',
      severe: 'Possible fracture, visible deformity, severe pain',
      life_threatening: 'Bone through skin, no feeling below injury, or severe deformity',
    },
  },
  {
    id: 'allergic',
    label: 'Allergic Reaction',
    icon: 'AlertTriangle',
    requiresPatientAge: true,
    severityDescriptions: {
      mild: 'Localized rash, itching, minor swelling',
      moderate: 'Spreading hives, facial swelling, nausea',
      severe: 'Throat tightening, difficulty breathing',
      life_threatening: 'Anaphylaxis - can\'t breathe, losing consciousness',
    },
    followUpQuestions: [
      breathingQuestion,
      {
        id: 'epipen',
        question: 'Does the person have an EpiPen?',
        reason: 'We ask because epinephrine is critical for severe allergic reactions',
        options: [
          { id: 'yes', label: 'Yes, has EpiPen' },
          { id: 'no', label: 'No EpiPen available' },
          { id: 'used', label: 'Already used EpiPen' },
        ],
      },
    ],
  },
  {
    id: 'head',
    label: 'Head Injury',
    icon: 'Brain',
    requiresPatientAge: true,
    severityDescriptions: {
      mild: 'Minor bump, no loss of consciousness, alert',
      moderate: 'Headache, brief dizziness, small cut',
      severe: 'Significant blow, confusion, vomiting',
      life_threatening: 'Unconscious, seizure, clear fluid from ears/nose',
    },
    followUpQuestions: [
      consciousnessQuestion,
      {
        id: 'head_symptoms',
        question: 'Any of these symptoms?',
        reason: 'We ask because these indicate potential serious brain injury',
        options: [
          { id: 'none', label: 'None of these' },
          { id: 'vomiting', label: 'Vomiting' },
          { id: 'confusion', label: 'Confusion' },
          { id: 'fluid', label: 'Fluid from ears/nose' },
        ],
      },
    ],
  },
  {
    id: 'choking',
    label: 'Choking',
    icon: 'CircleSlash',
    requiresPatientAge: true,
    severityDescriptions: {
      mild: 'Coughing but can breathe and speak',
      moderate: 'Difficulty breathing, weak cough',
      severe: 'Cannot speak, cough, or breathe properly',
      life_threatening: 'Silent, turning blue, losing consciousness',
    },
    followUpQuestions: [
      {
        id: 'can_cough',
        question: 'Can the person cough or speak?',
        reason: 'We ask because this determines if they need immediate intervention',
        options: [
          { id: 'yes', label: 'Yes, can cough/speak' },
          { id: 'weak', label: 'Weak cough only' },
          { id: 'no', label: 'Cannot cough or speak' },
        ],
      },
    ],
  },
  {
    id: 'chest_pain',
    label: 'Chest Pain',
    icon: 'HeartPulse',
    requiresPatientAge: false,
    severityDescriptions: {
      mild: 'Minor discomfort, clearly from muscle strain',
      moderate: 'Chest tightness, shortness of breath',
      severe: 'Crushing pain, pain radiating to arm/jaw',
      life_threatening: 'Severe chest pain with sweating, nausea, difficulty breathing',
    },
    followUpQuestions: [
      consciousnessQuestion,
      {
        id: 'chest_symptoms',
        question: 'Any of these symptoms with the chest pain?',
        reason: 'We ask because these may indicate a heart attack',
        options: [
          { id: 'none', label: 'None of these' },
          { id: 'arm_pain', label: 'Pain in arm or jaw' },
          { id: 'sweating', label: 'Sweating, nausea' },
          { id: 'both', label: 'Both of the above' },
        ],
      },
    ],
  },
  {
    id: 'poisoning',
    label: 'Poisoning',
    icon: 'Skull',
    requiresPatientAge: true,
    severityDescriptions: {
      mild: 'Small amount ingested, no symptoms yet',
      moderate: 'Nausea, vomiting, or mild symptoms',
      severe: 'Significant symptoms, drowsiness',
      life_threatening: 'Unconscious, seizures, difficulty breathing',
    },
    followUpQuestions: [
      consciousnessQuestion,
      {
        id: 'poison_type',
        question: 'What type of substance?',
        reason: 'We ask because treatment differs based on what was ingested',
        options: [
          { id: 'medication', label: 'Medication/pills' },
          { id: 'chemical', label: 'Household chemical' },
          { id: 'plant', label: 'Plant or mushroom' },
          { id: 'unknown', label: 'Unknown/other' },
        ],
      },
    ],
  },
  {
    id: 'bite_sting',
    label: 'Bite / Sting',
    icon: 'Bug',
    requiresPatientAge: true,
    severityDescriptions: {
      mild: 'Minor insect bite, localized pain/itching',
      moderate: 'Larger reaction, spreading redness',
      severe: 'Animal bite, signs of infection, spreading reaction',
      life_threatening: 'Allergic reaction, snake bite, difficulty breathing',
    },
    followUpQuestions: [
      {
        id: 'bite_source',
        question: 'What caused the bite or sting?',
        reason: 'We ask because treatment varies significantly by source',
        options: [
          { id: 'insect', label: 'Insect (bee, wasp, etc.)' },
          { id: 'spider', label: 'Spider' },
          { id: 'animal', label: 'Animal (dog, cat, etc.)' },
          { id: 'snake', label: 'Snake' },
          { id: 'unknown', label: 'Unknown' },
        ],
      },
    ],
  },
  {
    id: 'eye',
    label: 'Eye Injury',
    icon: 'Eye',
    requiresPatientAge: false,
    severityDescriptions: {
      mild: 'Minor irritation, something in eye',
      moderate: 'Chemical splash, significant pain',
      severe: 'Cut near eye, severe pain, vision affected',
      life_threatening: 'Object embedded in eye, chemical burn, sudden vision loss',
    },
    followUpQuestions: [
      {
        id: 'eye_cause',
        question: 'What happened to the eye?',
        reason: 'We ask because chemical burns need immediate flushing',
        options: [
          { id: 'debris', label: 'Something in eye' },
          { id: 'chemical', label: 'Chemical splash' },
          { id: 'impact', label: 'Hit or poked' },
          { id: 'cut', label: 'Cut or puncture' },
        ],
      },
    ],
  },
  {
    id: 'unresponsive',
    label: 'Unresponsive / CPR',
    icon: 'Activity',
    requiresPatientAge: true,
    severityDescriptions: {
      mild: 'Drowsy but responds when called',
      moderate: 'Difficult to wake, responds to touch',
      severe: 'Only responds to pain',
      life_threatening: 'Not responding at all, not breathing normally',
    },
    followUpQuestions: [
      breathingQuestion,
      {
        id: 'pulse',
        question: 'Can you feel a pulse?',
        reason: 'We ask because no pulse means CPR is needed immediately',
        options: [
          { id: 'yes', label: 'Yes, has pulse' },
          { id: 'weak', label: 'Weak or irregular pulse' },
          { id: 'no', label: 'No pulse found' },
          { id: 'unsure', label: 'Not sure how to check' },
        ],
      },
    ],
  },
  {
    id: 'other',
    label: 'Other / Not Sure',
    icon: 'HelpCircle',
    requiresPatientAge: false,
    severityDescriptions: {
      mild: 'Minor issue, not urgent',
      moderate: 'Concerning but stable',
      severe: 'Significant issue needing prompt attention',
      life_threatening: 'Feels like an emergency',
    },
  },
];

// Patient age group options with reasoning
export const patientAgeGroups = [
  {
    id: 'adult',
    label: 'Adult',
    description: '13 years or older',
  },
  {
    id: 'child',
    label: 'Child',
    description: '1-12 years old',
  },
  {
    id: 'infant',
    label: 'Infant',
    description: 'Under 1 year old',
  },
] as const;

export const patientAgeReason = 'We ask because first aid techniques and medication dosing differ for children and infants.';

// Helper to get category by ID
export function getCategoryById(id: string): InjuryCategory | undefined {
  return injuryCategories.find((cat) => cat.id === id);
}

// Helper to get severity level config
export function getSeverityConfig(hint: SeverityHint) {
  return severityLevels.find((s) => s.id === hint);
}
