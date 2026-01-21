// ===========================================
// FIRST AID FAST - Core Types
// ===========================================

// -------------------------------------------
// INVENTORY TYPES
// -------------------------------------------

export type ItemType = 'consumable' | 'critical' | 'reusable';

export type ExpirationStatus = 'fresh' | 'expiring_soon' | 'expires_this_month' | 'expired';

export interface InventoryItem {
  id: string;
  user_id: string;
  name: string;
  quantity: number;
  type: ItemType;
  category: ItemCategory;
  alert_threshold: number;
  replace_after_use: boolean;
  expiration_date: string | null;
  image_url: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export type ItemCategory =
  | 'wound_care'
  | 'bleeding_control'
  | 'breathing'
  | 'immobilization'
  | 'medications'
  | 'tools'
  | 'protection'
  | 'burn_care'
  | 'other';

export interface InventoryAlert {
  id: string;
  item_id: string;
  item_name: string;
  priority: 'LOW' | 'OUT' | 'URGENT' | 'EXPIRED';
  message: string;
  created_at: string;
  resolved: boolean;
}

// -------------------------------------------
// TRIAGE & GUIDANCE TYPES
// -------------------------------------------

export type Severity = 'low' | 'moderate' | 'high' | 'emergency';

export type SeverityHint = 'mild' | 'moderate' | 'severe' | 'life_threatening';

export type PatientAgeGroup = 'adult' | 'child' | 'infant';

export interface FollowUpQuestion {
  id: string;
  question: string;
  reason: string; // "We ask because..."
  options: { id: string; label: string }[];
}

export interface InjuryCategory {
  id: string; // matches firstAidProtocols id prefix
  label: string;
  icon: string; // lucide icon name
  severityDescriptions: Record<SeverityHint, string>;
  requiresPatientAge: boolean;
  followUpQuestions?: FollowUpQuestion[];
}

export interface GuidedTriageInput {
  category?: string;
  severity_hint?: SeverityHint;
  patient_age_group?: PatientAgeGroup;
  additional_context?: Record<string, string>;
  description?: string;
}

export interface TriageResult {
  severity: Severity;
  body_part: string;
  injury_type: string;
  patient_type: 'adult' | 'child' | 'infant' | 'unknown';
  keywords: string[];
  requires_911: boolean;
  summary: string;
}

export interface GuidanceStep {
  step_number: number;
  instruction: string;
  required_items: RequiredItem[];
  warning: string | null;
  tip: string | null;
  video_timestamp?: number;
}

export interface RequiredItem {
  name: string;
  quantity: number;
  in_stock: boolean;
  current_quantity: number;
  alternative: string | null;
  image_url: string | null;
  description?: string;
}

export interface GuidanceResult {
  injury_summary: string;
  severity: Severity;
  steps: GuidanceStep[];
  video_suggestions: VideoSuggestion[];
  warnings: string[];
  when_to_call_911: string[];
}

export interface VideoSuggestion {
  title: string;
  url: string;
  thumbnail: string;
  duration: string;
  channel: string;
  relevance_score: number;
}

// -------------------------------------------
// READINESS TYPES
// -------------------------------------------

export interface ReadinessScore {
  overall: number;
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  breakdown: {
    stock_level: number;
    critical_items: number;
    expirations: number;
    completeness: number;
  };
  blockers: string[];
  suggestions: string[];
}

// -------------------------------------------
// MISSION TYPES
// -------------------------------------------

export type ActivityType =
  | 'hiking'
  | 'camping'
  | 'water_sports'
  | 'rock_climbing'
  | 'kids_sports'
  | 'road_trip'
  | 'international_travel'
  | 'workshop_diy'
  | 'remote_backcountry'
  | 'general';

export interface MissionProfile {
  activity: ActivityType;
  custom_description: string | null;
  duration: 'day' | 'weekend' | 'week_plus';
  party_size: number;
  environment: string;
}

export interface MissionReadiness {
  mission: MissionProfile;
  score: number;
  ready_items: InventoryItem[];
  missing_items: MissionItem[];
  warnings: string[];
  pro_tips: string[];
  estimated_cost: number;
}

export interface MissionItem {
  name: string;
  priority: 'required' | 'recommended' | 'optional';
  reason: string;
  estimated_price: number;
}

// -------------------------------------------
// USER TYPES
// -------------------------------------------

export interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

// -------------------------------------------
// USAGE TRACKING
// -------------------------------------------

export interface UsageLog {
  id: string;
  user_id: string;
  item_id: string;
  quantity_used: number;
  incident_id: string | null;
  used_at: string;
}

export interface Incident {
  id: string;
  user_id: string;
  triage_result: TriageResult;
  guidance_provided: GuidanceResult;
  items_used: string[];
  resolved: boolean;
  notes: string | null;
  created_at: string;
}
