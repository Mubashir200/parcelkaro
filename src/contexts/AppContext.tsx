import type { Session } from '@supabase/supabase-js';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { ENV_CONFIG, isSupabaseConfigured } from '@/constants/config';
import { supabase } from '@/lib/supabase';
import {
  fetchUserProfile,
  getActiveLiveSession,
  persistLiveRoleSelection,
  signOutLive,
} from '@/services/authService';
import {
  clearDemoSession,
  getDemoSession,
  getOnboardingCompleted,
  getSavedLiveRole,
  saveDemoSession,
  saveLiveRolePreference,
  setOnboardingCompleted,
} from '@/services/storageService';
import type {
  AppMode,
  DemoSession,
  LiveProfile,
  TravellerApprovalStatus,
  UserRole,
} from '@/types/app';

interface AppContextValue {
  isHydrating: boolean;
  onboardingCompleted: boolean;
  appMode: AppMode | null;
  liveSession: Session | null;
  liveProfile: LiveProfile | null;
  demoSession: DemoSession | null;
  selectedRole: UserRole | null;
  travellerStatus: TravellerApprovalStatus;
  displayName: string;
  displayEmail: string;
  isAuthenticated: boolean;
  supabaseReady: boolean;
  completeOnboarding: () => Promise<void>;
  refreshLiveProfile: (sessionOverride?: Session | null) => Promise<void>;
  startDemoSession: (fullName?: string, email?: string) => Promise<void>;
  selectRole: (role: UserRole) => Promise<{ ok: boolean; warning?: string }>;
  signOut: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isHydrating, setIsHydrating] = useState(true);
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [liveSession, setLiveSession] = useState<Session | null>(null);
  const [liveProfile, setLiveProfile] = useState<LiveProfile | null>(null);
  const [localLiveRole, setLocalLiveRole] = useState<UserRole | null>(null);
  const [demoSession, setDemoSession] = useState<DemoSession | null>(null);

  const loadLiveProfile = useCallback(async (session: Session | null) => {
    if (!session?.user) {
      setLiveProfile(null);
      setLocalLiveRole(null);
      return;
    }
    const [profile, savedRole] = await Promise.all([
      fetchUserProfile(session.user),
      getSavedLiveRole(session.user.id),
    ]);
    setLiveProfile(profile);
    setLocalLiveRole(profile.role ?? savedRole);
  }, []);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      try {
        const [onboarded, existingDemo, existingLive] = await Promise.all([
          getOnboardingCompleted(),
          ENV_CONFIG.enableDemoMode ? getDemoSession() : Promise.resolve(null),
          getActiveLiveSession(),
        ]);

        if (!active) return;

        setOnboardingDone(onboarded);
        setLiveSession(existingLive);
        if (existingLive) {
          // Never mix live and demo sessions
          setDemoSession(null);
          await loadLiveProfile(existingLive);
        } else {
          setDemoSession(existingDemo);
        }
      } finally {
        if (active) {
          setIsHydrating(false);
        }
      }
    }

    void hydrate();

    return () => {
      active = false;
    };
  }, [loadLiveProfile]);

  useEffect(() => {
    if (!supabase) return;

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setLiveSession(nextSession);
      if (nextSession) {
        setDemoSession(null);
        void clearDemoSession();
        void loadLiveProfile(nextSession);
      } else {
        setLiveProfile(null);
        setLocalLiveRole(null);
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [loadLiveProfile]);

  const completeOnboarding = useCallback(async () => {
    await setOnboardingCompleted(true);
    setOnboardingDone(true);
  }, []);

  const refreshLiveProfile = useCallback(
    async (sessionOverride?: Session | null) => {
      const target = sessionOverride !== undefined ? sessionOverride : liveSession;
      await loadLiveProfile(target);
    },
    [liveSession, loadLiveProfile],
  );

  const startDemoSession = useCallback(async (fullName?: string, email?: string) => {
    if (!ENV_CONFIG.enableDemoMode) return;
    if (liveSession) {
      await signOutLive();
      setLiveSession(null);
      setLiveProfile(null);
      setLocalLiveRole(null);
    }

    const session: DemoSession = {
      id: `demo-${Date.now()}`,
      fullName: fullName?.trim() || 'Demo User',
      email: email?.trim().toLowerCase() || 'demo@parcelkaro.local',
      role: null,
      travellerStatus: 'not_started',
      createdAt: new Date().toISOString(),
    };

    await saveDemoSession(session);
    await setOnboardingCompleted(true);
    setOnboardingDone(true);
    setDemoSession(session);
  }, [liveSession]);

  const selectRole = useCallback(
    async (role: UserRole): Promise<{ ok: boolean; warning?: string }> => {
      if (liveSession?.user) {
        await saveLiveRolePreference(liveSession.user.id, role);
        setLocalLiveRole(role);
        setLiveProfile((prev) => (prev ? { ...prev, role } : prev));

        const result = await persistLiveRoleSelection(liveSession.user.id, role);
        if (!result.ok) {
          return {
            ok: true,
            warning:
              'Role saved locally on this device. Connect/apply the Supabase profiles migration to sync it to your server account.',
          };
        }
        return { ok: true };
      }

      if (demoSession) {
        const updated: DemoSession = {
          ...demoSession,
          role,
        };
        await saveDemoSession(updated);
        setDemoSession(updated);
        return { ok: true };
      }

      return { ok: false, warning: 'Please sign in before selecting a role.' };
    },
    [demoSession, liveSession],
  );

  const signOut = useCallback(async () => {
    // Explicit logout strictly clears session state and resets onboarding to Screen 1,
    // without calling AsyncStorage.clear() so unrelated local state stays safe.
    if (liveSession) {
      await signOutLive();
      setLiveSession(null);
      setLiveProfile(null);
      setLocalLiveRole(null);
    }
    if (demoSession) {
      await clearDemoSession();
      setDemoSession(null);
    }
    await setOnboardingCompleted(false);
    setOnboardingDone(false);
  }, [demoSession, liveSession]);

  const value = useMemo<AppContextValue>(() => {
    const appMode: AppMode | null = liveSession ? 'live' : demoSession ? 'demo' : null;
    const isAuthenticated = Boolean(liveSession || demoSession);
    const selectedRole: UserRole | null = liveSession
      ? liveProfile?.role ?? localLiveRole
      : demoSession?.role ?? null;
    const travellerStatus: TravellerApprovalStatus = liveSession
      ? liveProfile?.travellerApprovalStatus ?? 'not_started'
      : demoSession?.travellerStatus ?? 'not_started';
    const displayName = liveSession
      ? liveProfile?.fullName ?? liveSession.user.email ?? 'Parcelkaro User'
      : demoSession?.fullName ?? '';
    const displayEmail = liveSession
      ? liveSession.user.email ?? ''
      : demoSession?.email ?? '';

    return {
      isHydrating,
      onboardingCompleted: onboardingDone,
      appMode,
      liveSession,
      liveProfile,
      demoSession,
      selectedRole,
      travellerStatus,
      displayName,
      displayEmail,
      isAuthenticated,
      supabaseReady: isSupabaseConfigured,
      completeOnboarding,
      refreshLiveProfile,
      startDemoSession,
      selectRole,
      signOut,
    };
  }, [
    completeOnboarding,
    demoSession,
    isHydrating,
    liveProfile,
    liveSession,
    localLiveRole,
    onboardingDone,
    refreshLiveProfile,
    selectRole,
    signOut,
    startDemoSession,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider.');
  }
  return ctx;
}
