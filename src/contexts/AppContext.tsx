import type { Session } from '@supabase/supabase-js';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { isSupabaseConfigured } from '@/constants/config';
import { supabase } from '@/lib/supabase';
import {
  fetchUserProfileWithStatus,
  getActiveLiveSession,
  persistLiveRoleSelection,
  signOutLive,
} from '@/services/authService';
import {
  clearDemoSession,
  getOnboardingCompleted,
  getSavedLiveRole,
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
  initError: string | null;
  profileLoadedFromDb: boolean;
  profileLoadError: string | null;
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
  retryHydration: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
  refreshLiveProfile: (sessionOverride?: Session | null) => Promise<void>;
  selectRole: (role: UserRole) => Promise<{ ok: boolean; warning?: string }>;
  signOut: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isHydrating, setIsHydrating] = useState(true);
  const [initError, setInitError] = useState<string | null>(null);
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [liveSession, setLiveSession] = useState<Session | null>(null);
  const [liveProfile, setLiveProfile] = useState<LiveProfile | null>(null);
  const [profileLoadedFromDb, setProfileLoadedFromDb] = useState(false);
  const [profileLoadError, setProfileLoadError] = useState<string | null>(null);
  const [localLiveRole, setLocalLiveRole] = useState<UserRole | null>(null);
  const hydratingRef = useRef(false);

  const loadLiveProfile = useCallback(async (session: Session | null) => {
    if (!session?.user) {
      setLiveProfile(null);
      setProfileLoadedFromDb(false);
      setProfileLoadError(null);
      setLocalLiveRole(null);
      return;
    }
    const [result, savedRole] = await Promise.all([
      fetchUserProfileWithStatus(session.user),
      getSavedLiveRole(session.user.id),
    ]);
    setLiveProfile(result.profile);
    setProfileLoadedFromDb(result.loadedFromDb);
    setProfileLoadError(result.error ?? null);
    setLocalLiveRole(result.profile.role ?? savedRole);
  }, []);

  const runHydration = useCallback(async () => {
    if (hydratingRef.current) return;
    hydratingRef.current = true;
    try {
      // Remove any legacy demo session key selectively without touching unrelated storage.
      void clearDemoSession();

      const [onboarded, existingLive] = await Promise.all([
        getOnboardingCompleted(),
        getActiveLiveSession(),
      ]);

      setOnboardingDone(onboarded);
      setLiveSession(existingLive);
      if (existingLive) {
        await loadLiveProfile(existingLive);
      } else {
        setLiveProfile(null);
        setProfileLoadedFromDb(false);
        setProfileLoadError(null);
        setLocalLiveRole(null);
      }
      setInitError(null);
    } catch (err) {
      setInitError(
        err instanceof Error
          ? err.message
          : 'Unable to restore your Parcelkaro session. Please try again.',
      );
    } finally {
      hydratingRef.current = false;
      setIsHydrating(false);
    }
  }, [loadLiveProfile]);

  const hydrate = useCallback(async () => {
    setInitError(null);
    setIsHydrating(true);
    await runHydration();
  }, [runHydration]);

  useEffect(() => {
    let active = true;
    async function initialHydrate() {
      if (hydratingRef.current) return;
      hydratingRef.current = true;
      try {
        void clearDemoSession();
        const [onboarded, existingLive] = await Promise.all([
          getOnboardingCompleted(),
          getActiveLiveSession(),
        ]);
        if (!active) return;
        setOnboardingDone(onboarded);
        setLiveSession(existingLive);
        if (existingLive) {
          await loadLiveProfile(existingLive);
        } else {
          setLiveProfile(null);
          setProfileLoadedFromDb(false);
          setProfileLoadError(null);
          setLocalLiveRole(null);
        }
        setInitError(null);
      } catch (err) {
        if (!active) return;
        setInitError(
          err instanceof Error
            ? err.message
            : 'Unable to restore your Parcelkaro session. Please try again.',
        );
      } finally {
        hydratingRef.current = false;
        if (active) setIsHydrating(false);
      }
    }
    void initialHydrate();
    return () => {
      active = false;
    };
  }, [loadLiveProfile]);

  useEffect(() => {
    if (!supabase) return;

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setLiveSession(nextSession);
      if (nextSession) {
        void clearDemoSession();
        void loadLiveProfile(nextSession);
      } else {
        setLiveProfile(null);
        setProfileLoadedFromDb(false);
        setProfileLoadError(null);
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

  const selectRole = useCallback(
    async (role: UserRole): Promise<{ ok: boolean; warning?: string }> => {
      if (!liveSession?.user) {
        return { ok: false, warning: 'Please sign in before selecting a role.' };
      }

      await saveLiveRolePreference(liveSession.user.id, role);
      setLocalLiveRole(role);
      setLiveProfile((prev) => (prev ? { ...prev, role } : prev));

      const result = await persistLiveRoleSelection(liveSession.user.id, role);
      if (!result.ok) {
        return {
          ok: true,
          warning:
            'Role saved on this device. Ensure your Supabase profiles table allows role updates to sync across devices.',
        };
      }
      return { ok: true };
    },
    [liveSession],
  );

  const signOut = useCallback(async () => {
    // Explicit logout clears auth session state and resets onboarding to Screen 1,
    // without calling AsyncStorage.clear() so unrelated local state stays safe.
    if (liveSession) {
      await signOutLive();
      setLiveSession(null);
      setLiveProfile(null);
      setProfileLoadedFromDb(false);
      setProfileLoadError(null);
      setLocalLiveRole(null);
    }
    await clearDemoSession();
    await setOnboardingCompleted(false);
    setOnboardingDone(false);
  }, [liveSession]);

  const value = useMemo<AppContextValue>(() => {
    const appMode: AppMode | null = liveSession ? 'live' : null;
    const isAuthenticated = Boolean(liveSession);
    const selectedRole: UserRole | null = liveSession
      ? liveProfile?.role ?? localLiveRole
      : null;
    const travellerStatus: TravellerApprovalStatus = liveSession
      ? liveProfile?.travellerApprovalStatus ?? 'not_started'
      : 'not_started';
    const displayName = liveSession
      ? liveProfile?.fullName ?? liveSession.user.email ?? 'Parcelkaro User'
      : '';
    const displayEmail = liveSession ? liveSession.user.email ?? '' : '';

    return {
      isHydrating,
      initError,
      profileLoadedFromDb,
      profileLoadError,
      onboardingCompleted: onboardingDone,
      appMode,
      liveSession,
      liveProfile,
      demoSession: null,
      selectedRole,
      travellerStatus,
      displayName,
      displayEmail,
      isAuthenticated,
      supabaseReady: isSupabaseConfigured,
      retryHydration: hydrate,
      completeOnboarding,
      refreshLiveProfile,
      selectRole,
      signOut,
    };
  }, [
    completeOnboarding,
    hydrate,
    initError,
    isHydrating,
    liveProfile,
    liveSession,
    localLiveRole,
    onboardingDone,
    profileLoadError,
    profileLoadedFromDb,
    refreshLiveProfile,
    selectRole,
    signOut,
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
