import AsyncStorage from '@react-native-async-storage/async-storage';

import { STORAGE_KEYS } from '@/constants/storage';
import type {
  DemoStoreState,
  KycRecord,
  ParcelStatus,
  SenderProfile,
  TrackingEvent,
  TravellerProfile,
} from '@/types/models';

const STORE_VERSION = 2;

export function createEmptyKycRecord(): KycRecord {
  return {
    status: 'not_started',
    selectedDocType: null,
    sampleHolderName: '',
    sampleMaskedRef: '',
    sampleDob: '',
    frontImageUri: null,
    backImageUri: null,
    frontUsesSample: false,
    backUsesSample: false,
    selfieImageUri: null,
    selfieUsesPlaceholder: false,
    currentStep: 1,
    submittedAt: null,
    completedAt: null,
    isSimulated: false,
  };
}

export function createDefaultSenderProfile(
  userId: string,
  fullName = '',
  email = '',
): SenderProfile {
  return {
    userId,
    fullName,
    email,
    phone: '',
    phoneVerified: false,
    phoneVerificationMode: 'none',
    photoUri: null,
    dateOfBirth: '',
    address: null,
    savedAddresses: [],
    preferredCategories: ['documents', 'clothes'],
    contactPreference: 'in_app',
    notifications: {
      parcelUpdates: true,
      messages: true,
      promotions: false,
    },
    setupStep: 1,
    setupCompleted: false,
    updatedAt: new Date().toISOString(),
  };
}

export function createDefaultTravellerProfile(
  userId: string,
  fullName = '',
  email = '',
): TravellerProfile {
  return {
    userId,
    fullName,
    email,
    phone: '',
    phoneVerified: false,
    phoneVerificationMode: 'none',
    photoUri: null,
    dateOfBirth: '',
    travelMode: 'car',
    vehicleType: '',
    vehicleRegMasked: '',
    preferredCategories: ['documents', 'books', 'clothes'],
    maxCapacityKg: 10,
    serviceAreas: [],
    homeAddress: null,
    maxDeliveryDistanceKm: 300,
    availableDays: [],
    generalNotes: '',
    notifications: {
      parcelUpdates: true,
      messages: true,
      promotions: false,
    },
    available: false,
    setupStep: 1,
    setupCompleted: false,
    kyc: createEmptyKycRecord(),
    updatedAt: new Date().toISOString(),
  };
}

export function createEmptyLocalStore(): DemoStoreState {
  return {
    version: STORE_VERSION,
    senderProfiles: {},
    travellerProfiles: {},
    parcels: [],
    trips: [],
    deliveries: [],
    trackingEvents: [],
    notifications: [],
    payments: [],
    declinedParcelIds: [],
    lastResetAt: new Date().toISOString(),
  };
}

function isLegacyDemoRecord(item: { id?: string; reference?: string; isDemo?: boolean }): boolean {
  if (item.isDemo) return true;
  if (item.id?.startsWith('demo-') || item.id?.startsWith('dlv-seed-') || item.id?.startsWith('evt-seed-') || item.id?.startsWith('pay-seed-')) {
    return true;
  }
  if (item.reference?.startsWith('PK-DEMO-') || item.reference?.startsWith('TR-DEMO-')) {
    return true;
  }
  return false;
}

/**
 * Loads local wizard/profile state ONLY.
 *
 * v18 guarantee: NEVER seeds fictional parcels, trips, deliveries, payments,
 * earnings, or notifications. Selectively strips any legacy seeded demo records
 * left behind by pre-v18 installs without calling AsyncStorage.clear().
 */
export async function loadDemoStore(): Promise<DemoStoreState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.demoStore);
    if (!raw) {
      return createEmptyLocalStore();
    }

    const parsed = JSON.parse(raw) as Partial<DemoStoreState>;
    const cleanSenderProfiles: Record<string, SenderProfile> = {};
    for (const [k, v] of Object.entries(parsed.senderProfiles ?? {})) {
      if (!k.startsWith('demo-')) {
        cleanSenderProfiles[k] = v;
      }
    }

    const cleanTravellerProfiles: Record<string, TravellerProfile> = {};
    for (const [k, v] of Object.entries(parsed.travellerProfiles ?? {})) {
      if (!k.startsWith('demo-')) {
        cleanTravellerProfiles[k] = v;
      }
    }

    const sanitized: DemoStoreState = {
      version: STORE_VERSION,
      senderProfiles: cleanSenderProfiles,
      travellerProfiles: cleanTravellerProfiles,
      parcels: (parsed.parcels ?? []).filter((p) => !isLegacyDemoRecord(p)),
      trips: (parsed.trips ?? []).filter((t) => !isLegacyDemoRecord(t)),
      deliveries: (parsed.deliveries ?? []).filter((d) => !isLegacyDemoRecord(d)),
      trackingEvents: (parsed.trackingEvents ?? []).filter(
        (e) => !e.isSimulated && !e.id.startsWith('evt-seed-'),
      ),
      notifications: (parsed.notifications ?? []).filter((n) => !n.isSimulated),
      payments: (parsed.payments ?? []).filter(
        (p) => !p.isSimulated && !p.id.startsWith('pay-seed-'),
      ),
      declinedParcelIds: (parsed.declinedParcelIds ?? []).filter(
        (id) => !id.startsWith('demo-'),
      ),
      lastResetAt: parsed.lastResetAt ?? new Date().toISOString(),
    };

    if (parsed.version !== STORE_VERSION) {
      await saveDemoStore(sanitized);
    }

    return sanitized;
  } catch {
    return createEmptyLocalStore();
  }
}

export async function saveDemoStore(state: DemoStoreState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.demoStore, JSON.stringify(state));
}

export async function resetDemoStoreStorage(): Promise<DemoStoreState> {
  const empty = createEmptyLocalStore();
  await saveDemoStore(empty);
  return empty;
}

export function createTrackingEvent(params: {
  parcelId: string;
  type: ParcelStatus | 'created' | 'payment' | 'note';
  title: string;
  description: string;
  locationLabel?: string;
  isSimulated: boolean;
}): TrackingEvent {
  return {
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    parcelId: params.parcelId,
    type: params.type,
    title: params.title,
    description: params.description,
    locationLabel: params.locationLabel,
    timestamp: new Date().toISOString(),
    isSimulated: params.isSimulated,
  };
}
