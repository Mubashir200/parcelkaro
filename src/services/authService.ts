import type { Session, User } from '@supabase/supabase-js';
import * as WebBrowser from 'expo-web-browser';

import { APP_IDENTITY, isGoogleSignInReady, isSupabaseConfigured } from '@/constants/config';
import { supabase } from '@/lib/supabase';
import type {
  AuthResult,
  LiveProfile,
  TravellerApprovalStatus,
  UserRole,
} from '@/types/app';
import { formatAuthError, normalizeEmail } from '@/utils/validation';

WebBrowser.maybeCompleteAuthSession();

const NOT_CONFIGURED_MESSAGE =
  'Live Supabase authentication is not connected yet. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env, or try Demo Mode.';

export async function getActiveLiveSession(): Promise<Session | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    return null;
  }
  return data.session;
}

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<AuthResult<Session>> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: NOT_CONFIGURED_MESSAGE };
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: normalizeEmail(email),
    password,
  });

  if (error || !data.session) {
    return {
      ok: false,
      error: formatAuthError(error?.message),
    };
  }

  return { ok: true, data: data.session };
}

export async function signUpWithEmail(
  fullName: string,
  email: string,
  password: string,
): Promise<AuthResult<Session | null>> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: NOT_CONFIGURED_MESSAGE };
  }

  const { data, error } = await supabase.auth.signUp({
    email: normalizeEmail(email),
    password,
    options: {
      emailRedirectTo: APP_IDENTITY.authCallbackUrl,
      data: {
        full_name: fullName.trim(),
      },
    },
  });

  if (error) {
    return {
      ok: false,
      error: formatAuthError(error.message),
    };
  }

  const requiresEmailConfirmation = Boolean(data.user && !data.session);
  return {
    ok: true,
    data: data.session ?? null,
    requiresEmailConfirmation,
  };
}

export async function sendPasswordResetEmail(email: string): Promise<AuthResult> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: NOT_CONFIGURED_MESSAGE };
  }

  const { error } = await supabase.auth.resetPasswordForEmail(normalizeEmail(email), {
    redirectTo: APP_IDENTITY.authCallbackUrl,
  });

  if (error) {
    return { ok: false, error: formatAuthError(error.message) };
  }

  return { ok: true };
}

export async function signInWithGoogleOAuth(): Promise<AuthResult<Session>> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: NOT_CONFIGURED_MESSAGE };
  }
  if (!isGoogleSignInReady) {
    return {
      ok: false,
      error:
        'Google Sign-In setup is pending. Please configure Google OAuth credentials to use this feature.',
    };
  }

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: APP_IDENTITY.authCallbackUrl,
      skipBrowserRedirect: true,
    },
  });

  if (error || !data.url) {
    return { ok: false, error: formatAuthError(error?.message) };
  }

  const browserResult = await WebBrowser.openAuthSessionAsync(
    data.url,
    APP_IDENTITY.authCallbackUrl,
  );

  if (browserResult.type !== 'success' || !browserResult.url) {
    return { ok: false, error: 'Google sign-in was cancelled.' };
  }

  return handleAuthCallbackUrl(browserResult.url);
}

function parseParamsFromUrl(rawUrl: string): Record<string, string> {
  const params: Record<string, string> = {};
  const queryStart = rawUrl.indexOf('?');
  const hashStart = rawUrl.indexOf('#');

  const segments: string[] = [];
  if (queryStart !== -1) {
    const end = hashStart !== -1 && hashStart > queryStart ? hashStart : rawUrl.length;
    segments.push(rawUrl.slice(queryStart + 1, end));
  }
  if (hashStart !== -1) {
    segments.push(rawUrl.slice(hashStart + 1));
  }

  for (const segment of segments) {
    const search = new URLSearchParams(segment);
    search.forEach((value, key) => {
      params[key] = value;
    });
  }

  return params;
}

export async function handleAuthCallbackUrl(url: string): Promise<AuthResult<Session>> {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: NOT_CONFIGURED_MESSAGE };
  }

  const params = parseParamsFromUrl(url);
  if (params.error || params.error_description) {
    return {
      ok: false,
      error: formatAuthError(params.error_description ?? params.error),
    };
  }

  if (params.code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(params.code);
    if (error || !data.session) {
      return { ok: false, error: formatAuthError(error?.message) };
    }
    return { ok: true, data: data.session };
  }

  if (params.access_token && params.refresh_token) {
    const { data, error } = await supabase.auth.setSession({
      access_token: params.access_token,
      refresh_token: params.refresh_token,
    });
    if (error || !data.session) {
      return { ok: false, error: formatAuthError(error?.message) };
    }
    return { ok: true, data: data.session };
  }

  return {
    ok: false,
    error: 'Authentication callback did not contain valid session credentials.',
  };
}

export async function signOutLive(): Promise<AuthResult> {
  if (!supabase) {
    return { ok: true };
  }
  const { error } = await supabase.auth.signOut();
  if (error) {
    return { ok: false, error: formatAuthError(error.message) };
  }
  return { ok: true };
}

interface RawProfileRow {
  id: string;
  full_name: string | null;
  role: string | null;
  traveller_approval_status: string | null;
  sender_setup_completed: boolean | null;
  traveller_setup_completed: boolean | null;
}

function normalizeRole(value: string | null | undefined): UserRole | null {
  return value === 'sender' || value === 'traveller' ? value : null;
}

function normalizeTravellerStatus(value: string | null | undefined): TravellerApprovalStatus {
  if (value === 'pending_review' || value === 'approved' || value === 'rejected') {
    return value;
  }
  return 'not_started';
}

export async function fetchUserProfile(user: User): Promise<LiveProfile> {
  const metadataName =
    typeof user.user_metadata?.full_name === 'string' && user.user_metadata.full_name.trim()
      ? user.user_metadata.full_name.trim()
      : (user.email ?? 'Parcelkaro User').split('@')[0] ?? 'Parcelkaro User';

  const fallbackProfile: LiveProfile = {
    id: user.id,
    fullName: metadataName,
    email: user.email ?? '',
    role: null,
    travellerApprovalStatus: 'not_started',
    senderSetupCompleted: false,
    travellerSetupCompleted: false,
  };

  if (!supabase) return fallbackProfile;

  try {
    const { data, error } = await supabase
      .from('profiles')
      .select(
        'id, full_name, role, traveller_approval_status, sender_setup_completed, traveller_setup_completed',
      )
      .eq('id', user.id)
      .maybeSingle<RawProfileRow>();

    if (error || !data) {
      return fallbackProfile;
    }

    return {
      id: data.id,
      fullName: data.full_name?.trim() || metadataName,
      email: user.email ?? '',
      role: normalizeRole(data.role),
      travellerApprovalStatus: normalizeTravellerStatus(data.traveller_approval_status),
      senderSetupCompleted: Boolean(data.sender_setup_completed),
      travellerSetupCompleted: Boolean(data.traveller_setup_completed),
    };
  } catch {
    return fallbackProfile;
  }
}

export async function persistLiveRoleSelection(
  userId: string,
  role: UserRole,
): Promise<AuthResult> {
  if (!supabase) {
    return { ok: false, error: NOT_CONFIGURED_MESSAGE };
  }

  try {
    const { error } = await supabase.from('profiles').update({ role }).eq('id', userId);
    if (error) {
      return { ok: false, error: formatAuthError(error.message) };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to save role selection.',
    };
  }
}
