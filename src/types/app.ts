import type { ImageSourcePropType } from 'react-native';

export type UserRole = 'sender' | 'traveller';

export type AppMode = 'live' | 'demo';

export type TravellerApprovalStatus =
  | 'not_started'
  | 'pending_review'
  | 'approved'
  | 'rejected';

export interface OnboardingSlide {
  id: string;
  key: string;
  heading: string;
  description: string;
  image: ImageSourcePropType;
  primaryLabel?: string;
  isFinal?: boolean;
  accentTone?: 'purple' | 'orange' | 'success';
}

export interface DemoSession {
  id: string;
  fullName: string;
  email: string;
  role: UserRole | null;
  travellerStatus: TravellerApprovalStatus;
  createdAt: string;
}

export interface LiveProfile {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  avatarPath?: string | null;
  role: UserRole | null;
  travellerApprovalStatus: TravellerApprovalStatus;
  senderSetupCompleted: boolean;
  travellerSetupCompleted: boolean;
}

export interface AuthResult<T = void> {
  ok: boolean;
  data?: T;
  error?: string;
  requiresEmailConfirmation?: boolean;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}
