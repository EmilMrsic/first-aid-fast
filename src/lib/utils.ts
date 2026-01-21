import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Format date for display
export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// Get expiration status
export function getExpirationStatus(expirationDate: string | null): {
  status: 'fresh' | 'expiring_soon' | 'expires_this_month' | 'expired';
  label: string;
  color: string;
} {
  if (!expirationDate) {
    return { status: 'fresh', label: 'No expiration', color: 'text-gray-500' };
  }

  const now = new Date();
  const expDate = new Date(expirationDate);
  const daysUntilExpiry = Math.ceil((expDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (daysUntilExpiry < 0) {
    return { status: 'expired', label: 'Expired', color: 'text-red-600' };
  }
  if (daysUntilExpiry <= 30) {
    return { status: 'expires_this_month', label: `Expires in ${daysUntilExpiry} days`, color: 'text-orange-600' };
  }
  if (daysUntilExpiry <= 180) {
    return { status: 'expiring_soon', label: `Expires in ${Math.ceil(daysUntilExpiry / 30)} months`, color: 'text-yellow-600' };
  }
  return { status: 'fresh', label: formatDate(expirationDate), color: 'text-green-600' };
}

// Get severity color
export function getSeverityColor(severity: string): string {
  switch (severity) {
    case 'emergency':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'high':
      return 'bg-orange-100 text-orange-800 border-orange-200';
    case 'moderate':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'low':
      return 'bg-green-100 text-green-800 border-green-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
}

// Get grade color
export function getGradeColor(grade: string): string {
  switch (grade) {
    case 'A':
      return 'text-green-600';
    case 'B':
      return 'text-blue-600';
    case 'C':
      return 'text-yellow-600';
    case 'D':
      return 'text-orange-600';
    case 'F':
      return 'text-red-600';
    default:
      return 'text-gray-600';
  }
}

// Calculate readiness grade from score
export function getGradeFromScore(score: number): 'A' | 'B' | 'C' | 'D' | 'F' {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

// Category icons and labels
export const categoryConfig: Record<string, { label: string; icon: string }> = {
  wound_care: { label: 'Wound Care', icon: '🩹' },
  bleeding_control: { label: 'Bleeding Control', icon: '🩸' },
  breathing: { label: 'Breathing', icon: '💨' },
  immobilization: { label: 'Immobilization', icon: '🦴' },
  medications: { label: 'Medications', icon: '💊' },
  tools: { label: 'Tools', icon: '✂️' },
  protection: { label: 'Protection', icon: '🧤' },
  burn_care: { label: 'Burn Care', icon: '🔥' },
  other: { label: 'Other', icon: '📦' },
};

// Activity icons
export const activityConfig: Record<string, { label: string; icon: string }> = {
  hiking: { label: 'Hiking', icon: '🥾' },
  camping: { label: 'Camping', icon: '🏕️' },
  water_sports: { label: 'Water Sports', icon: '🏊' },
  rock_climbing: { label: 'Rock Climbing', icon: '🧗' },
  kids_sports: { label: 'Kids Sports', icon: '⚽' },
  road_trip: { label: 'Road Trip', icon: '🚗' },
  international_travel: { label: 'Travel', icon: '✈️' },
  workshop_diy: { label: 'Workshop/DIY', icon: '🔧' },
  remote_backcountry: { label: 'Backcountry', icon: '⛰️' },
  general: { label: 'General', icon: '🏠' },
};

// Parse streaming JSON (handles partial JSON)
export function parsePartialJSON(text: string): unknown | null {
  try {
    // Try to find JSON object or array
    const jsonMatch = text.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    return null;
  } catch {
    return null;
  }
}

// Debounce function
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}
