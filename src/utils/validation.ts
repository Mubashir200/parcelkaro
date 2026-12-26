import type { ValidationResult } from '@/types/app';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateFullName(name: string): ValidationResult {
  const trimmed = name.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter your full name.' };
  }
  if (trimmed.length < 2) {
    return { valid: false, error: 'Full name must be at least 2 characters.' };
  }
  if (trimmed.length > 80) {
    return { valid: false, error: 'Full name is too long.' };
  }
  return { valid: true };
}

export function validateEmail(email: string): ValidationResult {
  const normalized = normalizeEmail(email);
  if (!normalized) {
    return { valid: false, error: 'Please enter your email address.' };
  }
  if (!EMAIL_PATTERN.test(normalized)) {
    return { valid: false, error: 'Please enter a valid email address.' };
  }
  return { valid: true };
}

export interface PasswordChecks {
  minLength: boolean;
  hasLetter: boolean;
  hasNumber: boolean;
}

export function getPasswordChecks(password: string): PasswordChecks {
  return {
    minLength: password.length >= 8,
    hasLetter: /[A-Za-z]/.test(password),
    hasNumber: /\d/.test(password),
  };
}

export function validatePassword(password: string, requireStrong = true): ValidationResult {
  if (!password) {
    return { valid: false, error: 'Please enter your password.' };
  }
  if (!requireStrong) {
    return { valid: true };
  }
  const checks = getPasswordChecks(password);
  if (!checks.minLength) {
    return { valid: false, error: 'Password must be at least 8 characters long.' };
  }
  if (!checks.hasLetter || !checks.hasNumber) {
    return { valid: false, error: 'Password must include at least one letter and one number.' };
  }
  return { valid: true };
}

export function validateConfirmPassword(password: string, confirmPassword: string): ValidationResult {
  if (!confirmPassword) {
    return { valid: false, error: 'Please confirm your password.' };
  }
  if (password !== confirmPassword) {
    return { valid: false, error: 'Passwords do not match.' };
  }
  return { valid: true };
}

export function formatAuthError(rawMessage?: string): string {
  if (!rawMessage) {
    return 'Something went wrong. Please try again.';
  }
  const msg = rawMessage.toLowerCase();
  if (msg.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please check your details and try again.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Please confirm your email address using the link we sent to your inbox.';
  }
  if (msg.includes('user already registered')) {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (msg.includes('rate limit') || msg.includes('too many requests')) {
    return 'Too many attempts right now. Please wait a moment and try again.';
  }
  if (msg.includes('network request failed') || msg.includes('failed to fetch')) {
    return 'Unable to reach Parcelkaro servers. Check your internet connection and retry.';
  }
  return rawMessage;
}
