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
  enableDemoMode: process.env.EXPO_PUBLIC_ENABLE_DEMO_MODE !== 'false',
} as const;

export const isSupabaseConfigured = Boolean(
  ENV_CONFIG.supabaseUrl &&
    ENV_CONFIG.supabasePublishableKey &&
    ENV_CONFIG.supabaseUrl.startsWith('http'),
);

export const isGoogleSignInReady = isSupabaseConfigured && ENV_CONFIG.googleOAuthEnabled;
