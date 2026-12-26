import AsyncStorage from '@react-native-async-storage/async-storage';

import { STORAGE_KEYS } from '@/constants/storage';
import type { DemoSession, UserRole } from '@/types/app';

export async function getOnboardingCompleted(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(STORAGE_KEYS.onboardingCompleted);
    return value === 'true';
  } catch {
    return false;
  }
}

export async function setOnboardingCompleted(completed: boolean): Promise<void> {
  if (completed) {
    await AsyncStorage.setItem(STORAGE_KEYS.onboardingCompleted, 'true');
  } else {
    await AsyncStorage.removeItem(STORAGE_KEYS.onboardingCompleted);
  }
}

export async function getDemoSession(): Promise<DemoSession | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.demoSession);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DemoSession>;
    if (!parsed.id || !parsed.email || !parsed.fullName) {
      return null;
    }
    return {
      id: parsed.id,
      fullName: parsed.fullName,
      email: parsed.email,
      role: parsed.role === 'sender' || parsed.role === 'traveller' ? parsed.role : null,
      travellerStatus:
        parsed.travellerStatus === 'pending_review' ||
        parsed.travellerStatus === 'approved' ||
        parsed.travellerStatus === 'rejected'
          ? parsed.travellerStatus
          : 'not_started',
      createdAt: parsed.createdAt ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export async function saveDemoSession(session: DemoSession): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.demoSession, JSON.stringify(session));
}

export async function clearDemoSession(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEYS.demoSession);
}

export async function getSavedLiveRole(userId: string): Promise<UserRole | null> {
  try {
    const raw = await AsyncStorage.getItem(`${STORAGE_KEYS.selectedLiveRolePrefix}${userId}`);
    if (raw === 'sender' || raw === 'traveller') {
      return raw;
    }
    return null;
  } catch {
    return null;
  }
}

export async function saveLiveRolePreference(userId: string, role: UserRole): Promise<void> {
  await AsyncStorage.setItem(`${STORAGE_KEYS.selectedLiveRolePrefix}${userId}`, role);
}

export async function clearLiveRolePreference(userId: string): Promise<void> {
  await AsyncStorage.removeItem(`${STORAGE_KEYS.selectedLiveRolePrefix}${userId}`);
}
