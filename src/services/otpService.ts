import Constants from 'expo-constants';

import { DEMO_OTP_CODE } from '@/constants/domain';

export type OtpEnvironment = 'development' | 'preview' | 'production';

export const TEST_OTP_BANNER_LABEL = 'TEST MODE — No SMS sent';

/**
 * Resolves the build environment safely (fail-closed to 'production' when unknown
 * in a non-__DEV__ bundle so test OTP can never leak into production builds).
 */
export function resolveOtpEnvironment(): OtpEnvironment {
  const extraEnv = Constants.expoConfig?.extra?.appEnv;
  const raw = (
    (typeof extraEnv === 'string' && extraEnv) ||
    process.env.EXPO_PUBLIC_APP_ENV ||
    process.env.APP_ENV ||
    ''
  )
    .trim()
    .toLowerCase();

  if (raw === 'production') return 'production';
  if (raw === 'preview') return 'preview';
  if (raw === 'development') return 'development';
  return __DEV__ ? 'development' : 'production';
}

export function isTestOtpEnabledForEnv(env: OtpEnvironment, isDev: boolean): boolean {
  if (env === 'production' && !isDev) return false;
  return isDev || env === 'development' || env === 'preview';
}

export function isTestOtpEnabled(): boolean {
  return isTestOtpEnabledForEnv(resolveOtpEnvironment(), __DEV__);
}

export interface SendOtpResult {
  ok: boolean;
  mode?: 'test';
  bannerLabel?: string;
  resendSeconds?: number;
  error?: string;
}

export interface VerifyOtpResult {
  ok: boolean;
  mode?: 'test';
  error?: string;
}

export function sendOtpCode(phoneInput: string): SendOtpResult {
  const digits = phoneInput.replace(/\D/g, '');
  if (digits.length !== 10) {
    return {
      ok: false,
      error: 'Enter a valid 10-digit Indian mobile number first.',
    };
  }

  if (!isTestOtpEnabled()) {
    return {
      ok: false,
      error:
        'Live SMS OTP verification is not configured in this production build yet.',
    };
  }

  return {
    ok: true,
    mode: 'test',
    bannerLabel: TEST_OTP_BANNER_LABEL,
    resendSeconds: 30,
  };
}

/**
 * Pure validator so automated tests can explicitly verify production rejection.
 * NEVER grants Traveller KYC approval or claims real phone ownership.
 */
export function verifyOtpCodeForEnv(
  rawCode: string,
  env: OtpEnvironment,
  isDev: boolean,
): VerifyOtpResult {
  const code = rawCode.trim();
  if (!code) {
    return { ok: false, error: 'Please enter the 6-digit OTP code.' };
  }
  if (!/^\d{6}$/.test(code)) {
    return { ok: false, error: 'OTP must be exactly 6 digits.' };
  }

  if (!isTestOtpEnabledForEnv(env, isDev)) {
    return {
      ok: false,
      error:
        'Test OTP is disabled in production builds. Connect an official SMS OTP provider (e.g. MSG91) before verifying live numbers.',
    };
  }

  if (code !== DEMO_OTP_CODE) {
    return {
      ok: false,
      error: `Incorrect OTP code. In test mode, enter ${DEMO_OTP_CODE}.`,
    };
  }

  return { ok: true, mode: 'test' };
}

export function verifyOtpCode(rawCode: string): VerifyOtpResult {
  return verifyOtpCodeForEnv(rawCode, resolveOtpEnvironment(), __DEV__);
}

/**
 * Provider integration note:
 * Do NOT integrate unofficial WhatsApp automation (e.g. OpenWA).
 * Future live OTP options: MSG91 or official WhatsApp Business Cloud API.
 */
