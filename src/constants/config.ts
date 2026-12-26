export const APP_IDENTITY = {
  name: 'Parcelkaro',
  scheme: 'parcelkaro',
  androidPackage: 'com.parcelkaro.app',
  authCallbackPath: 'auth/callback',
  authCallbackUrl: 'parcelkaro://auth/callback',
} as const;

const rawSupabaseUrl = (process.env.EXPO_PUBLIC_SUPABASE_URL ?? '').trim();
const rawSupabaseKey = (process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '').trim();

export const ENV_CONFIG = {
  supabaseUrl: rawSupabaseUrl,
  supabasePublishableKey: rawSupabaseKey,
  googleOAuthEnabled: process.env.EXPO_PUBLIC_GOOGLE_OAUTH_ENABLED === 'true',
  // Demo Mode is disabled in the user-facing Parcelkaro application (v18).
  enableDemoMode: false,
} as const;

function isPlaceholderValue(value: string): boolean {
  const upper = value.toUpperCase();
  return (
    upper.includes('YOUR_EXISTING_') ||
    upper.includes('YOUR_SUPABASE_') ||
    upper.includes('PLACEHOLDER') ||
    value.startsWith('<')
  );
}

const isValidSupabaseUrl = (value: string): boolean => {
  if (!value || isPlaceholderValue(value)) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

export const isSupabaseConfigured = Boolean(
  isValidSupabaseUrl(ENV_CONFIG.supabaseUrl) &&
    ENV_CONFIG.supabasePublishableKey &&
    !isPlaceholderValue(ENV_CONFIG.supabasePublishableKey),
);

export const isGoogleSignInReady = isSupabaseConfigured && ENV_CONFIG.googleOAuthEnabled;
