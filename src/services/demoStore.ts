import AsyncStorage from '@react-native-async-storage/async-storage';

import { DEMO_OTP_CODE, findCityCoords } from '@/constants/domain';
import { STORAGE_KEYS } from '@/constants/storage';
import { calculateDistanceKm } from '@/services/locationService';
import { buildNotification } from '@/services/notificationService';
import { calculateParcelPrice } from '@/services/pricingService';
import type {
  DemoStoreState,
  KycRecord,
  Parcel,
  ParcelStatus,
  PaymentRecord,
  SenderProfile,
  TrackingEvent,
  Trip,
} from '@/types/models';

const STORE_VERSION = 1;

export function createEmptyKycRecord(): KycRecord {
  return {
    status: 'not_started',
    selectedDocType: null,
    sampleHolderName: '',
    sampleMaskedRef: '',
    sampleDob: '1998-06-15',
    frontImageUri: null,
    backImageUri: null,
    frontUsesSample: false,
    backUsesSample: false,
    selfieImageUri: null,
    selfieUsesPlaceholder: false,
    currentStep: 1,
    submittedAt: null,
    completedAt: null,
    isSimulated: true,
  };
}

export function createDefaultSenderProfile(
  userId: string,
  fullName = 'Demo Sender',
  email = 'demo@parcelkaro.local',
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
  fullName = 'Demo Traveller',
  email = 'demo@parcelkaro.local',
): import('@/types/models').TravellerProfile {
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
    vehicleType: 'Hatchback',
    vehicleRegMasked: 'DEMO-01-XX-1234',
    preferredCategories: ['documents', 'books', 'clothes'],
    maxCapacityKg: 15,
    serviceAreas: ['Bengaluru', 'Hyderabad'],
    homeAddress: null,
    maxDeliveryDistanceKm: 400,
    availableDays: ['Mon', 'Wed', 'Fri', 'Sat'],
    generalNotes: '',
    notifications: {
      parcelUpdates: true,
      messages: true,
      promotions: false,
    },
    available: true,
    setupStep: 1,
    setupCompleted: false,
    kyc: createEmptyKycRecord(),
    updatedAt: new Date().toISOString(),
  };
}

function hoursAgoIso(hours: number): string {
  return new Date(Date.now() - hours * 3600 * 1000).toISOString();
}

function hoursAheadIso(hours: number): string {
  return new Date(Date.now() + hours * 3600 * 1000).toISOString();
}

export function buildSeedDemoStore(): DemoStoreState {
  const blrCoords = findCityCoords('Bengaluru');
  const hydCoords = findCityCoords('Hyderabad');
  const mumCoords = findCityCoords('Mumbai');
  const punCoords = findCityCoords('Pune');

  const p1Dist = calculateDistanceKm(blrCoords, hydCoords);
  const p2Dist = calculateDistanceKm(mumCoords, punCoords);

  const parcel1: Parcel = {
    id: 'demo-pcl-1001',
    reference: 'PK-DEMO-1001',
    senderId: 'demo-sender-seed',
    senderName: 'Meera Nair (Demo)',
    travellerId: null,
    travellerName: null,
    travellerMode: null,
    pickupAddress: {
      id: 'addr-seed-1',
      label: 'Indiranagar Office',
      houseNo: '14B',
      street: '100 Feet Road',
      locality: 'Indiranagar',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560038',
      coordinates: blrCoords,
      source: 'demo_pin',
    },
    destinationAddress: {
      id: 'addr-seed-2',
      label: 'Hitech City Hub',
      houseNo: '202',
      street: 'Cyber Towers Road',
      locality: 'Madhapur',
      city: 'Hyderabad',
      state: 'Telangana',
      pinCode: '500081',
      coordinates: hydCoords,
      source: 'demo_pin',
    },
    recipient: { name: 'Arjun Reddy (Demo)', phone: '9800001122', landmark: 'Near Metro Gate 2' },
    category: 'books',
    description: 'Two engineering textbooks wrapped safely in bubble sleeve',
    weightKg: 2.5,
    dimensions: { lengthCm: 30, widthCm: 22, heightCm: 8 },
    fragile: false,
    specialInstructions: 'Keep dry during transit',
    pickupInstructions: 'Call 10 minutes before arrival',
    deliveryInstructions: 'Hand over at reception if recipient unavailable',
    preferredTiming: 'Standard (Next day)',
    images: [],
    price: calculateParcelPrice({
      distanceKm: p1Dist,
      weightKg: 2.5,
      category: 'books',
      fragile: false,
      isIndicative: true,
    }),
    paymentStatus: 'paid_demo',
    status: 'pending',
    pickupOtpDemo: DEMO_OTP_CODE,
    deliveryOtpDemo: DEMO_OTP_CODE,
    createdAt: hoursAgoIso(6),
    updatedAt: hoursAgoIso(6),
    estimatedDelivery: 'Tomorrow (Demo Estimate)',
    isDemo: true,
  };

  const parcel2: Parcel = {
    id: 'demo-pcl-1002',
    reference: 'PK-DEMO-1002',
    senderId: 'demo-sender-seed',
    senderName: 'Vikram Joshi (Demo)',
    travellerId: 'demo-trv-seed',
    travellerName: 'Ananya Verma (Demo)',
    travellerMode: 'train',
    pickupAddress: {
      id: 'addr-seed-3',
      label: 'Bandra Home',
      houseNo: '504',
      street: 'Linking Road',
      locality: 'Bandra West',
      city: 'Mumbai',
      state: 'Maharashtra',
      pinCode: '400050',
      coordinates: mumCoords,
      source: 'demo_pin',
    },
    destinationAddress: {
      id: 'addr-seed-4',
      label: 'Koregaon Park Flat',
      houseNo: '9',
      street: 'Lane 5',
      locality: 'Koregaon Park',
      city: 'Pune',
      state: 'Maharashtra',
      pinCode: '411001',
      coordinates: punCoords,
      source: 'demo_pin',
    },
    recipient: { name: 'Riya Kulkarni (Demo)', phone: '9800003344' },
    category: 'documents',
    description: 'Sealed legal envelope (non-original copies)',
    weightKg: 0.5,
    dimensions: { lengthCm: 32, widthCm: 24, heightCm: 2 },
    fragile: false,
    specialInstructions: 'Do not fold envelope',
    pickupInstructions: 'Available 9 AM to 7 PM',
    deliveryInstructions: 'Verify demo OTP before handover',
    preferredTiming: 'Urgent (Same day if matched)',
    images: [],
    price: calculateParcelPrice({
      distanceKm: p2Dist,
      weightKg: 0.5,
      category: 'documents',
      fragile: false,
      isIndicative: true,
    }),
    paymentStatus: 'paid_demo',
    status: 'delivered',
    pickupOtpDemo: DEMO_OTP_CODE,
    deliveryOtpDemo: DEMO_OTP_CODE,
    createdAt: hoursAgoIso(36),
    updatedAt: hoursAgoIso(12),
    estimatedDelivery: 'Delivered (Demo)',
    isDemo: true,
  };

  const trip1: Trip = {
    id: 'demo-trip-501',
    reference: 'TR-DEMO-501',
    travellerId: 'demo-trv-seed',
    travellerName: 'Rohan Sharma (Demo)',
    originCity: 'Bengaluru',
    originAddress: 'Majestic Central Hub',
    originCoords: blrCoords,
    destinationCity: 'Hyderabad',
    destinationAddress: 'Gachibowli Circle',
    destinationCoords: hydCoords,
    departureIso: hoursAheadIso(18),
    arrivalIso: hoursAheadIso(27),
    travelMode: 'car',
    vehicleType: 'Sedan',
    maxCapacityKg: 15,
    availableCapacityKg: 12,
    acceptedCategories: ['documents', 'books', 'clothes'],
    acceptsFragile: false,
    suggestedFee: 280,
    notes: 'Regular weekend drive along NH44 (Demo trip)',
    distanceKm: p1Dist,
    status: 'active',
    createdAt: hoursAgoIso(4),
    isDemo: true,
  };

  const trackingEvents: TrackingEvent[] = [
    {
      id: 'evt-seed-1',
      parcelId: parcel1.id,
      type: 'created',
      title: 'Demo Booking Created',
      description: 'Parcel PK-DEMO-1001 is waiting for a matching traveller.',
      locationLabel: 'Bengaluru',
      timestamp: hoursAgoIso(6),
      isSimulated: true,
    },
    {
      id: 'evt-seed-2',
      parcelId: parcel2.id,
      type: 'created',
      title: 'Demo Booking Created',
      description: 'Sealed envelope booked for Mumbai → Pune.',
      locationLabel: 'Mumbai',
      timestamp: hoursAgoIso(36),
      isSimulated: true,
    },
    {
      id: 'evt-seed-3',
      parcelId: parcel2.id,
      type: 'picked_up',
      title: 'Picked Up (Demo OTP)',
      description: 'Traveller picked up the parcel after simulated OTP check.',
      locationLabel: 'Bandra West, Mumbai',
      timestamp: hoursAgoIso(24),
      isSimulated: true,
    },
    {
      id: 'evt-seed-4',
      parcelId: parcel2.id,
      type: 'delivered',
      title: 'Delivered (Demo)',
      description: 'Simulated delivery completed and recipient confirmed OTP.',
      locationLabel: 'Koregaon Park, Pune',
      timestamp: hoursAgoIso(12),
      isSimulated: true,
    },
  ];

  const payments: PaymentRecord[] = [
    {
      id: 'pay-seed-1',
      parcelId: parcel1.id,
      parcelReference: parcel1.reference,
      amount: parcel1.price.total,
      method: 'upi_demo',
      status: 'paid_demo',
      timestamp: hoursAgoIso(6),
      receiptNo: 'DEMO-RCP-100101',
      isSimulated: true,
    },
    {
      id: 'pay-seed-2',
      parcelId: parcel2.id,
      parcelReference: parcel2.reference,
      amount: parcel2.price.total,
      method: 'wallet_demo',
      status: 'paid_demo',
      timestamp: hoursAgoIso(36),
      receiptNo: 'DEMO-RCP-100202',
      isSimulated: true,
    },
  ];

  return {
    version: STORE_VERSION,
    senderProfiles: {},
    travellerProfiles: {},
    parcels: [parcel1, parcel2],
    trips: [trip1],
    deliveries: [
      {
        id: 'dlv-seed-1002',
        parcelId: parcel2.id,
        parcelReference: parcel2.reference,
        travellerId: 'demo-trv-seed',
        travellerName: 'Ananya Verma (Demo)',
        status: 'delivered',
        pickupOtpVerified: true,
        deliveryOtpVerified: true,
        transitProgressPct: 100,
        stepIndex: 8,
        completedAt: hoursAgoIso(12),
        earningsAmount: parcel2.price.travellerPayout,
        updatedAt: hoursAgoIso(12),
        isDemo: true,
      },
    ],
    trackingEvents,
    notifications: [
      buildNotification({
        userId: 'all',
        roleScope: 'all',
        title: 'Welcome to Parcelkaro Demo Mode',
        message: 'Sample bookings, trips, OTP (123456), and tracking are local simulations.',
        type: 'system',
        isSimulated: true,
      }),
      buildNotification({
        userId: 'all',
        roleScope: 'traveller',
        title: 'New Demo Parcel Request',
        message: 'Bengaluru → Hyderabad · Books (2.5 kg) is available to accept.',
        type: 'booking',
        relatedId: parcel1.id,
        isSimulated: true,
      }),
    ],
    payments,
    declinedParcelIds: [],
    lastResetAt: new Date().toISOString(),
  };
}

export async function loadDemoStore(): Promise<DemoStoreState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.demoStore);
    if (!raw) {
      const seed = buildSeedDemoStore();
      await saveDemoStore(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<DemoStoreState>;
    if (parsed.version !== STORE_VERSION || !Array.isArray(parsed.parcels)) {
      const seed = buildSeedDemoStore();
      await saveDemoStore(seed);
      return seed;
    }
    return {
      version: STORE_VERSION,
      senderProfiles: parsed.senderProfiles ?? {},
      travellerProfiles: parsed.travellerProfiles ?? {},
      parcels: parsed.parcels ?? [],
      trips: parsed.trips ?? [],
      deliveries: parsed.deliveries ?? [],
      trackingEvents: parsed.trackingEvents ?? [],
      notifications: parsed.notifications ?? [],
      payments: parsed.payments ?? [],
      declinedParcelIds: parsed.declinedParcelIds ?? [],
      lastResetAt: parsed.lastResetAt ?? new Date().toISOString(),
    };
  } catch {
    return buildSeedDemoStore();
  }
}

export async function saveDemoStore(state: DemoStoreState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.demoStore, JSON.stringify(state));
}

export async function resetDemoStoreStorage(): Promise<DemoStoreState> {
  const seed = buildSeedDemoStore();
  await saveDemoStore(seed);
  return seed;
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
