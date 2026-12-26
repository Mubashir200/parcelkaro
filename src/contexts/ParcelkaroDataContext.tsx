import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { DEMO_OTP_CODE, findCityCoords } from '@/constants/domain';
import { useApp } from '@/contexts/AppContext';
import {
  loadDemoAvatarUri,
  removeDemoAvatarUri,
  removeLiveAvatar,
  resolveLiveAvatarSignedUrl,
  saveDemoAvatarUri,
  uploadLiveAvatar,
} from '@/services/avatarService';
import { persistLiveProfileDetails } from '@/services/authService';
import {
  createDefaultSenderProfile,
  createDefaultTravellerProfile,
  createTrackingEvent,
  loadDemoStore,
  resetDemoStoreStorage,
  saveDemoStore,
} from '@/services/demoStore';
import { calculateDistanceKm } from '@/services/locationService';
import { buildNotification } from '@/services/notificationService';
import { emitDemoRealtime, subscribeDemoRealtime } from '@/services/realtimeService';
import type {
  Address,
  AdminOverviewStats,
  Delivery,
  DemoStoreState,
  KycRecord,
  Parcel,
  ParcelCategory,
  ParcelDimensions,
  ParcelStatus,
  PaymentRecord,
  PriceBreakdown,
  RealtimeEvent,
  RecipientInfo,
  SenderProfile,
  TrackingEvent,
  TravelMode,
  Trip,
  TravellerProfile,
} from '@/types/models';

export interface CreateBookingInput {
  pickupAddress: Address;
  destinationAddress: Address;
  recipient: RecipientInfo;
  category: ParcelCategory;
  description: string;
  weightKg: number;
  dimensions: ParcelDimensions;
  fragile: boolean;
  specialInstructions: string;
  pickupInstructions: string;
  deliveryInstructions: string;
  preferredTiming: string;
  images: string[];
  price: PriceBreakdown;
  preferredTravellerName?: string | null;
  clientToken: string;
}

export interface CreateTripInput {
  originCity: string;
  originAddress: string;
  destinationCity: string;
  destinationAddress: string;
  departureIso: string;
  arrivalIso: string;
  travelMode: TravelMode;
  vehicleType: string;
  maxCapacityKg: number;
  availableCapacityKg: number;
  acceptedCategories: ParcelCategory[];
  acceptsFragile: boolean;
  suggestedFee: number;
  notes: string;
}

interface ParcelkaroDataContextValue {
  ready: boolean;
  store: DemoStoreState;
  senderProfile: SenderProfile;
  travellerProfile: TravellerProfile;
  userAvatarUri: string | null;
  unreadNotificationsCount: number;
  lastRealtimeEvent: RealtimeEvent | null;
  adminStats: AdminOverviewStats;
  saveUserAvatar: (localUri: string) => Promise<{ ok: boolean; error?: string }>;
  removeUserAvatar: () => Promise<{ ok: boolean; error?: string }>;
  updateSharedIdentity: (patch: { fullName: string; phone: string }) => Promise<{ ok: boolean; error?: string }>;
  updateSenderProfile: (patch: Partial<SenderProfile>) => Promise<void>;
  saveSenderAddress: (address: Address, setDefault?: boolean) => Promise<void>;
  deleteSenderAddress: (addressId: string) => Promise<void>;
  updateTravellerProfile: (patch: Partial<TravellerProfile>) => Promise<void>;
  updateTravellerKyc: (patch: Partial<KycRecord>) => Promise<void>;
  toggleTravellerAvailability: () => Promise<{ ok: boolean; error?: string }>;
  createBooking: (input: CreateBookingInput) => Promise<{ ok: boolean; parcel?: Parcel; error?: string }>;
  cancelParcel: (parcelId: string) => Promise<void>;
  publishTrip: (input: CreateTripInput) => Promise<{ ok: boolean; trip?: Trip; error?: string }>;
  acceptParcelDelivery: (parcelId: string) => Promise<{ ok: boolean; delivery?: Delivery; error?: string }>;
  declineParcel: (parcelId: string) => Promise<void>;
  advanceDelivery: (params: {
    parcelId: string;
    nextStatus: ParcelStatus;
    transitProgressPct?: number;
    stepIndex: number;
    note?: string;
    pickupOtpVerified?: boolean;
    deliveryOtpVerified?: boolean;
  }) => Promise<{ ok: boolean; error?: string }>;
  recordPayment: (record: PaymentRecord) => Promise<void>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  getTrackingForParcel: (parcelId: string) => TrackingEvent[];
  getDeliveryForParcel: (parcelId: string) => Delivery | undefined;
  resetDemoData: () => Promise<void>;
}

const ParcelkaroDataContext = createContext<ParcelkaroDataContextValue | undefined>(undefined);

const EMPTY_STORE: DemoStoreState = {
  version: 1,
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

export function ParcelkaroDataProvider({ children }: { children: React.ReactNode }) {
  const { appMode, liveSession, liveProfile, demoSession, displayName, displayEmail, refreshLiveProfile } = useApp();
  const [ready, setReady] = useState(false);
  const [store, setStore] = useState<DemoStoreState>(EMPTY_STORE);
  const [userAvatarUri, setUserAvatarUri] = useState<string | null>(null);
  const [lastRealtimeEvent, setLastRealtimeEvent] = useState<RealtimeEvent | null>(null);
  const bookingTokensRef = useRef<Set<string>>(new Set());

  const activeUserId = liveSession?.user.id ?? demoSession?.id ?? 'guest';

  useEffect(() => {
    let active = true;
    async function hydrateAvatar() {
      if (appMode === 'live') {
        const signed = await resolveLiveAvatarSignedUrl(liveProfile?.avatarPath);
        if (active) setUserAvatarUri(signed);
      } else {
        const local = await loadDemoAvatarUri();
        if (active) setUserAvatarUri(local);
      }
    }
    void hydrateAvatar();
    return () => {
      active = false;
    };
  }, [appMode, liveProfile?.avatarPath]);

  useEffect(() => {
    let active = true;
    void loadDemoStore().then((loaded) => {
      if (!active) return;
      setStore(loaded);
      setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return subscribeDemoRealtime((evt) => {
      setLastRealtimeEvent(evt);
    });
  }, []);

  const commitStore = useCallback(async (updater: (prev: DemoStoreState) => DemoStoreState) => {
    let nextSnapshot: DemoStoreState | null = null;
    setStore((prev) => {
      const next = updater(prev);
      nextSnapshot = next;
      return next;
    });
    if (nextSnapshot) {
      await saveDemoStore(nextSnapshot);
    }
  }, []);

  const senderProfile = useMemo<SenderProfile>(() => {
    const existing = store.senderProfiles[activeUserId];
    if (existing) return existing;
    return createDefaultSenderProfile(
      activeUserId,
      displayName || 'Parcelkaro Sender',
      displayEmail || 'sender@parcelkaro.local',
    );
  }, [activeUserId, displayEmail, displayName, store.senderProfiles]);

  const travellerProfile = useMemo<TravellerProfile>(() => {
    const existing = store.travellerProfiles[activeUserId];
    if (existing) return existing;
    return createDefaultTravellerProfile(
      activeUserId,
      displayName || 'Parcelkaro Traveller',
      displayEmail || 'traveller@parcelkaro.local',
    );
  }, [activeUserId, displayEmail, displayName, store.travellerProfiles]);

  const saveUserAvatar = useCallback(
    async (localUri: string): Promise<{ ok: boolean; error?: string }> => {
      if (appMode === 'live' && liveSession?.user) {
        const uploaded = await uploadLiveAvatar(liveSession.user.id, localUri);
        if (!uploaded.ok) {
          return { ok: false, error: uploaded.error };
        }
        const profileRes = await persistLiveProfileDetails(liveSession.user.id, {
          avatarPath: uploaded.storagePath ?? null,
        });
        if (!profileRes.ok) {
          return {
            ok: false,
            error:
              'Photo uploaded, but saving the avatar reference to your profile failed. Apply migration 0003 if needed.',
          };
        }
        setUserAvatarUri(uploaded.uri ?? localUri);
        await refreshLiveProfile(liveSession);
        return { ok: true };
      }

      const saved = await saveDemoAvatarUri(localUri);
      if (!saved.ok) return { ok: false, error: saved.error };
      setUserAvatarUri(saved.uri ?? localUri);
      return { ok: true };
    },
    [appMode, liveSession, refreshLiveProfile],
  );

  const removeUserAvatar = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    if (appMode === 'live' && liveSession?.user) {
      const removed = await removeLiveAvatar(liveProfile?.avatarPath);
      if (!removed.ok) return { ok: false, error: removed.error };
      await persistLiveProfileDetails(liveSession.user.id, { avatarPath: null });
      setUserAvatarUri(null);
      await refreshLiveProfile(liveSession);
      return { ok: true };
    }
    const res = await removeDemoAvatarUri();
    if (!res.ok) return { ok: false, error: res.error };
    setUserAvatarUri(null);
    return { ok: true };
  }, [appMode, liveProfile?.avatarPath, liveSession, refreshLiveProfile]);

  const updateSharedIdentity = useCallback(
    async (patch: { fullName: string; phone: string }): Promise<{ ok: boolean; error?: string }> => {
      if (appMode === 'live' && liveSession?.user) {
        const res = await persistLiveProfileDetails(liveSession.user.id, patch);
        if (!res.ok) return { ok: false, error: res.error };
        await refreshLiveProfile(liveSession);
      }
      await commitStore((prev) => {
        const s =
          prev.senderProfiles[activeUserId] ??
          createDefaultSenderProfile(activeUserId, patch.fullName, displayEmail);
        const t =
          prev.travellerProfiles[activeUserId] ??
          createDefaultTravellerProfile(activeUserId, patch.fullName, displayEmail);
        const now = new Date().toISOString();
        return {
          ...prev,
          senderProfiles: {
            ...prev.senderProfiles,
            [activeUserId]: { ...s, fullName: patch.fullName, phone: patch.phone, updatedAt: now },
          },
          travellerProfiles: {
            ...prev.travellerProfiles,
            [activeUserId]: { ...t, fullName: patch.fullName, phone: patch.phone, updatedAt: now },
          },
        };
      });
      return { ok: true };
    },
    [activeUserId, appMode, commitStore, displayEmail, liveSession, refreshLiveProfile],
  );

  const updateSenderProfile = useCallback(
    async (patch: Partial<SenderProfile>) => {
      await commitStore((prev) => {
        const current =
          prev.senderProfiles[activeUserId] ??
          createDefaultSenderProfile(
            activeUserId,
            displayName || 'Parcelkaro Sender',
            displayEmail || 'sender@parcelkaro.local',
          );
        return {
          ...prev,
          senderProfiles: {
            ...prev.senderProfiles,
            [activeUserId]: {
              ...current,
              ...patch,
              userId: activeUserId,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [activeUserId, commitStore, displayEmail, displayName],
  );

  const saveSenderAddress = useCallback(
    async (address: Address, setDefault = true) => {
      await commitStore((prev) => {
        const current =
          prev.senderProfiles[activeUserId] ??
          createDefaultSenderProfile(activeUserId, displayName, displayEmail);
        const list = current.savedAddresses.filter((a) => a.id !== address.id);
        const normalized = setDefault
          ? list.map((a) => ({ ...a, isDefault: false }))
          : list;
        const entry: Address = { ...address, isDefault: setDefault };
        const nextSaved = [entry, ...normalized];
        return {
          ...prev,
          senderProfiles: {
            ...prev.senderProfiles,
            [activeUserId]: {
              ...current,
              address: setDefault ? entry : current.address ?? entry,
              savedAddresses: nextSaved,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [activeUserId, commitStore, displayEmail, displayName],
  );

  const deleteSenderAddress = useCallback(
    async (addressId: string) => {
      await commitStore((prev) => {
        const current = prev.senderProfiles[activeUserId];
        if (!current) return prev;
        const remaining = current.savedAddresses.filter((a) => a.id !== addressId);
        return {
          ...prev,
          senderProfiles: {
            ...prev.senderProfiles,
            [activeUserId]: {
              ...current,
              savedAddresses: remaining,
              address:
                current.address?.id === addressId ? remaining[0] ?? null : current.address,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [activeUserId, commitStore],
  );

  const updateTravellerProfile = useCallback(
    async (patch: Partial<TravellerProfile>) => {
      await commitStore((prev) => {
        const current =
          prev.travellerProfiles[activeUserId] ??
          createDefaultTravellerProfile(
            activeUserId,
            displayName || 'Parcelkaro Traveller',
            displayEmail || 'traveller@parcelkaro.local',
          );
        return {
          ...prev,
          travellerProfiles: {
            ...prev.travellerProfiles,
            [activeUserId]: {
              ...current,
              ...patch,
              userId: activeUserId,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [activeUserId, commitStore, displayEmail, displayName],
  );

  const updateTravellerKyc = useCallback(
    async (patch: Partial<KycRecord>) => {
      await commitStore((prev) => {
        const current =
          prev.travellerProfiles[activeUserId] ??
          createDefaultTravellerProfile(
            activeUserId,
            displayName || 'Parcelkaro Traveller',
            displayEmail || 'traveller@parcelkaro.local',
          );
        return {
          ...prev,
          travellerProfiles: {
            ...prev.travellerProfiles,
            [activeUserId]: {
              ...current,
              kyc: {
                ...current.kyc,
                ...patch,
                isSimulated: true,
              },
              updatedAt: new Date().toISOString(),
            },
          },
        };
      });
      if (patch.status === 'completed_demo' || patch.status === 'submitted_demo') {
        emitDemoRealtime('availability_changed', activeUserId);
      }
    },
    [activeUserId, commitStore, displayEmail, displayName],
  );

  const toggleTravellerAvailability = useCallback(async () => {
    if (appMode === 'live') {
      return {
        ok: false,
        error:
          'Live availability requires server-side KYC approval before accepting real delivery assignments.',
      };
    }
    const nextValue = !travellerProfile.available;
    await updateTravellerProfile({ available: nextValue });
    emitDemoRealtime('availability_changed', activeUserId);
    return { ok: true };
  }, [activeUserId, appMode, travellerProfile.available, updateTravellerProfile]);

  const createBooking = useCallback(
    async (input: CreateBookingInput) => {
      if (bookingTokensRef.current.has(input.clientToken)) {
        return { ok: false, error: 'This booking has already been submitted.' };
      }
      bookingTokensRef.current.add(input.clientToken);

      const now = new Date().toISOString();
      const seq = String(Math.floor(1000 + Math.random() * 8999));
      const parcelId = `demo-pcl-${Date.now()}`;
      const reference = `PK-DEMO-${seq}`;
      const isMatchedPreview = Boolean(input.preferredTravellerName);

      const parcel: Parcel = {
        id: parcelId,
        reference,
        senderId: activeUserId,
        senderName: senderProfile.fullName || displayName || 'Demo Sender',
        travellerId: null,
        travellerName: input.preferredTravellerName ?? null,
        travellerMode: null,
        pickupAddress: input.pickupAddress,
        destinationAddress: input.destinationAddress,
        recipient: input.recipient,
        category: input.category,
        description: input.description,
        weightKg: input.weightKg,
        dimensions: input.dimensions,
        fragile: input.fragile,
        specialInstructions: input.specialInstructions,
        pickupInstructions: input.pickupInstructions,
        deliveryInstructions: input.deliveryInstructions,
        preferredTiming: input.preferredTiming,
        images: input.images,
        price: input.price,
        paymentStatus: 'pending_demo',
        status: isMatchedPreview ? 'pending' : 'pending',
        pickupOtpDemo: DEMO_OTP_CODE,
        deliveryOtpDemo: DEMO_OTP_CODE,
        createdAt: now,
        updatedAt: now,
        estimatedDelivery: 'Indicative Demo Estimate',
        isDemo: true,
      };

      const event = createTrackingEvent({
        parcelId,
        type: 'created',
        title: 'Demo Booking Created',
        description: `Booking ${reference} created (${input.pickupAddress.city} → ${input.destinationAddress.city}).`,
        locationLabel: input.pickupAddress.city,
        isSimulated: true,
      });

      const senderNote = buildNotification({
        userId: activeUserId,
        roleScope: 'sender',
        title: `Booking Confirmed: ${reference}`,
        message: `${input.pickupAddress.city} → ${input.destinationAddress.city} · Waiting for a traveller (Demo).`,
        type: 'booking',
        relatedId: parcelId,
        isSimulated: true,
      });

      const travellerNote = buildNotification({
        userId: 'all',
        roleScope: 'traveller',
        title: 'New Demo Parcel Available',
        message: `${input.pickupAddress.city} → ${input.destinationAddress.city} · ${input.weightKg} kg`,
        type: 'booking',
        relatedId: parcelId,
        isSimulated: true,
      });

      await commitStore((prev) => ({
        ...prev,
        parcels: [parcel, ...prev.parcels],
        trackingEvents: [event, ...prev.trackingEvents],
        notifications: [senderNote, travellerNote, ...prev.notifications],
      }));

      emitDemoRealtime('parcel_created', parcelId);
      return { ok: true, parcel };
    },
    [activeUserId, commitStore, displayName, senderProfile.fullName],
  );

  const cancelParcel = useCallback(
    async (parcelId: string) => {
      const event = createTrackingEvent({
        parcelId,
        type: 'cancelled',
        title: 'Booking Cancelled (Demo)',
        description: 'Parcel booking was cancelled before handover.',
        isSimulated: true,
      });
      await commitStore((prev) => ({
        ...prev,
        parcels: prev.parcels.map((p) =>
          p.id === parcelId ? { ...p, status: 'cancelled', updatedAt: new Date().toISOString() } : p,
        ),
        deliveries: prev.deliveries.map((d) =>
          d.parcelId === parcelId
            ? { ...d, status: 'cancelled', updatedAt: new Date().toISOString() }
            : d,
        ),
        trackingEvents: [event, ...prev.trackingEvents],
      }));
      emitDemoRealtime('parcel_updated', parcelId);
    },
    [commitStore],
  );

  const publishTrip = useCallback(
    async (input: CreateTripInput) => {
      const dep = new Date(input.departureIso).getTime();
      const arr = new Date(input.arrivalIso).getTime();
      if (!Number.isFinite(dep) || !Number.isFinite(arr) || arr <= dep) {
        return { ok: false, error: 'Arrival date/time must be after departure date/time.' };
      }
      const originCoords = findCityCoords(input.originCity);
      const destCoords = findCityCoords(input.destinationCity);
      const trip: Trip = {
        id: `demo-trip-${Date.now()}`,
        reference: `TR-DEMO-${Math.floor(100 + Math.random() * 899)}`,
        travellerId: activeUserId,
        travellerName: travellerProfile.fullName || displayName || 'Demo Traveller',
        originCity: input.originCity,
        originAddress: input.originAddress,
        originCoords,
        destinationCity: input.destinationCity,
        destinationAddress: input.destinationAddress,
        destinationCoords: destCoords,
        departureIso: input.departureIso,
        arrivalIso: input.arrivalIso,
        travelMode: input.travelMode,
        vehicleType: input.vehicleType,
        maxCapacityKg: input.maxCapacityKg,
        availableCapacityKg: input.availableCapacityKg,
        acceptedCategories: input.acceptedCategories,
        acceptsFragile: input.acceptsFragile,
        suggestedFee: input.suggestedFee,
        notes: input.notes,
        distanceKm: calculateDistanceKm(originCoords, destCoords),
        status: 'active',
        createdAt: new Date().toISOString(),
        isDemo: true,
      };

      const note = buildNotification({
        userId: activeUserId,
        roleScope: 'traveller',
        title: `Demo Trip Published: ${trip.reference}`,
        message: `${trip.originCity} → ${trip.destinationCity} (${trip.travelMode})`,
        type: 'trip',
        relatedId: trip.id,
        isSimulated: true,
      });

      await commitStore((prev) => ({
        ...prev,
        trips: [trip, ...prev.trips],
        notifications: [note, ...prev.notifications],
      }));
      emitDemoRealtime('trip_published', trip.id);
      return { ok: true, trip };
    },
    [activeUserId, commitStore, displayName, travellerProfile.fullName],
  );

  const acceptParcelDelivery = useCallback(
    async (parcelId: string) => {
      if (appMode === 'live') {
        return {
          ok: false,
          error: 'Live parcel acceptance requires server-side KYC approval and availability check.',
        };
      }
      const target = store.parcels.find((p) => p.id === parcelId);
      if (!target) {
        return { ok: false, error: 'Parcel not found.' };
      }
      if (target.status !== 'pending') {
        return { ok: false, error: 'This parcel has already been matched or cancelled.' };
      }
      const existingDelivery = store.deliveries.find(
        (d) => d.parcelId === parcelId && d.status !== 'cancelled',
      );
      if (existingDelivery) {
        return { ok: false, error: 'This delivery was already accepted.' };
      }

      const now = new Date().toISOString();
      const delivery: Delivery = {
        id: `dlv-${Date.now()}`,
        parcelId: target.id,
        parcelReference: target.reference,
        travellerId: activeUserId,
        travellerName: travellerProfile.fullName || displayName || 'Demo Traveller',
        status: 'matched',
        pickupOtpVerified: false,
        deliveryOtpVerified: false,
        transitProgressPct: 10,
        stepIndex: 1,
        completedAt: null,
        earningsAmount: target.price.travellerPayout,
        updatedAt: now,
        isDemo: true,
      };

      const evt = createTrackingEvent({
        parcelId: target.id,
        type: 'matched',
        title: 'Traveller Matched (Demo)',
        description: `${delivery.travellerName} accepted ${target.reference}. Heading to pickup next.`,
        locationLabel: target.pickupAddress.city,
        isSimulated: true,
      });

      const senderNote = buildNotification({
        userId: target.senderId,
        roleScope: 'sender',
        title: `Traveller Matched: ${target.reference}`,
        message: `${delivery.travellerName} accepted your demo booking.`,
        type: 'match',
        relatedId: target.id,
        isSimulated: true,
      });

      const travellerNote = buildNotification({
        userId: activeUserId,
        roleScope: 'traveller',
        title: `Delivery Accepted: ${target.reference}`,
        message: `Pickup from ${target.pickupAddress.city}. Demo OTP: ${DEMO_OTP_CODE}.`,
        type: 'match',
        relatedId: target.id,
        isSimulated: true,
      });

      await commitStore((prev) => ({
        ...prev,
        parcels: prev.parcels.map((p) =>
          p.id === parcelId
            ? {
                ...p,
                status: 'matched',
                travellerId: activeUserId,
                travellerName: delivery.travellerName,
                travellerMode: travellerProfile.travelMode,
                updatedAt: now,
              }
            : p,
        ),
        deliveries: [delivery, ...prev.deliveries],
        trackingEvents: [evt, ...prev.trackingEvents],
        notifications: [senderNote, travellerNote, ...prev.notifications],
      }));

      emitDemoRealtime('parcel_matched', parcelId);
      return { ok: true, delivery };
    },
    [
      activeUserId,
      appMode,
      commitStore,
      displayName,
      store.deliveries,
      store.parcels,
      travellerProfile.fullName,
      travellerProfile.travelMode,
    ],
  );

  const declineParcel = useCallback(
    async (parcelId: string) => {
      await commitStore((prev) => ({
        ...prev,
        declinedParcelIds: prev.declinedParcelIds.includes(parcelId)
          ? prev.declinedParcelIds
          : [...prev.declinedParcelIds, parcelId],
      }));
    },
    [commitStore],
  );

  const advanceDelivery = useCallback(
    async (params: {
      parcelId: string;
      nextStatus: ParcelStatus;
      transitProgressPct?: number;
      stepIndex: number;
      note?: string;
      pickupOtpVerified?: boolean;
      deliveryOtpVerified?: boolean;
    }) => {
      const target = store.parcels.find((p) => p.id === params.parcelId);
      if (!target) return { ok: false, error: 'Parcel record not found.' };

      const now = new Date().toISOString();
      const titleMap: Partial<Record<ParcelStatus, string>> = {
        pickup_pending: 'En Route to Pickup (Demo)',
        picked_up: 'Parcel Picked Up (Demo OTP)',
        in_transit: 'In Transit (Demo Simulation)',
        arrived: 'Arrived at Destination (Demo)',
        delivered: 'Delivered Successfully (Demo)',
      };

      const evt = createTrackingEvent({
        parcelId: target.id,
        type: params.nextStatus,
        title: titleMap[params.nextStatus] ?? 'Status Updated (Demo)',
        description:
          params.note ?? `Parcel ${target.reference} moved to ${params.nextStatus.replace('_', ' ')}.`,
        locationLabel:
          params.nextStatus === 'arrived' || params.nextStatus === 'delivered'
            ? target.destinationAddress.city
            : target.pickupAddress.city,
        isSimulated: true,
      });

      const senderNote = buildNotification({
        userId: target.senderId,
        roleScope: 'sender',
        title: `${target.reference}: ${titleMap[params.nextStatus] ?? 'Updated'}`,
        message: evt.description,
        type:
          params.nextStatus === 'delivered'
            ? 'delivery'
            : params.nextStatus === 'picked_up'
              ? 'pickup'
              : 'transit',
        relatedId: target.id,
        isSimulated: true,
      });

      await commitStore((prev) => ({
        ...prev,
        parcels: prev.parcels.map((p) =>
          p.id === params.parcelId
            ? {
                ...p,
                status: params.nextStatus,
                updatedAt: now,
                estimatedDelivery:
                  params.nextStatus === 'delivered'
                    ? 'Delivered (Demo)'
                    : p.estimatedDelivery,
              }
            : p,
        ),
        deliveries: prev.deliveries.map((d) =>
          d.parcelId === params.parcelId
            ? {
                ...d,
                status: params.nextStatus,
                stepIndex: params.stepIndex,
                transitProgressPct:
                  params.transitProgressPct ?? d.transitProgressPct,
                pickupOtpVerified:
                  params.pickupOtpVerified ?? d.pickupOtpVerified,
                deliveryOtpVerified:
                  params.deliveryOtpVerified ?? d.deliveryOtpVerified,
                completedAt:
                  params.nextStatus === 'delivered' ? now : d.completedAt,
                updatedAt: now,
              }
            : d,
        ),
        trackingEvents: [evt, ...prev.trackingEvents],
        notifications: [senderNote, ...prev.notifications],
      }));

      emitDemoRealtime('delivery_updated', target.id);
      return { ok: true };
    },
    [commitStore, store.parcels],
  );

  const recordPayment = useCallback(
    async (record: PaymentRecord) => {
      const evt = createTrackingEvent({
        parcelId: record.parcelId,
        type: 'payment',
        title:
          record.status === 'paid_demo'
            ? 'Demo Payment Recorded'
            : 'Demo Payment Failed',
        description:
          record.status === 'paid_demo'
            ? `Simulated payment of ₹${record.amount} (${record.receiptNo}). No real money charged.`
            : `Simulated payment attempt failed (${record.receiptNo}).`,
        isSimulated: true,
      });

      const note = buildNotification({
        userId: activeUserId,
        roleScope: 'sender',
        title:
          record.status === 'paid_demo'
            ? `Demo Payment Success: ${record.parcelReference}`
            : `Demo Payment Failed: ${record.parcelReference}`,
        message: `Receipt ${record.receiptNo} · Simulated only.`,
        type: 'payment',
        relatedId: record.parcelId,
        isSimulated: true,
      });

      await commitStore((prev) => ({
        ...prev,
        payments: [record, ...prev.payments],
        parcels: prev.parcels.map((p) =>
          p.id === record.parcelId ? { ...p, paymentStatus: record.status } : p,
        ),
        trackingEvents: [evt, ...prev.trackingEvents],
        notifications: [note, ...prev.notifications],
      }));
      emitDemoRealtime('payment_updated', record.parcelId);
    },
    [activeUserId, commitStore],
  );

  const markNotificationRead = useCallback(
    async (notificationId: string) => {
      await commitStore((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === notificationId ? { ...n, read: true } : n,
        ),
      }));
    },
    [commitStore],
  );

  const markAllNotificationsRead = useCallback(async () => {
    await commitStore((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, [commitStore]);

  const getTrackingForParcel = useCallback(
    (parcelId: string) =>
      store.trackingEvents
        .filter((e) => e.parcelId === parcelId)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()),
    [store.trackingEvents],
  );

  const getDeliveryForParcel = useCallback(
    (parcelId: string) => store.deliveries.find((d) => d.parcelId === parcelId),
    [store.deliveries],
  );

  const resetDemoData = useCallback(async () => {
    bookingTokensRef.current.clear();
    const fresh = await resetDemoStoreStorage();
    setStore(fresh);
    emitDemoRealtime('parcel_updated');
  }, []);

  const unreadNotificationsCount = useMemo(
    () => store.notifications.filter((n) => !n.read).length,
    [store.notifications],
  );

  const adminStats = useMemo<AdminOverviewStats>(() => {
    const senderCount = Object.keys(store.senderProfiles).length;
    const travellerCount = Object.keys(store.travellerProfiles).length;
    const pendingKycCount = Object.values(store.travellerProfiles).filter(
      (t) => t.kyc.status === 'submitted_demo' || t.kyc.status === 'pending_demo',
    ).length;
    const activeDeliveries = store.deliveries.filter(
      (d) => d.status !== 'delivered' && d.status !== 'cancelled',
    ).length;
    const completedDeliveries = store.deliveries.filter(
      (d) => d.status === 'delivered',
    ).length;
    const demoRevenueTotal = store.payments
      .filter((p) => p.status === 'paid_demo')
      .reduce((sum, p) => sum + p.amount, 0);

    return {
      totalUsers: Math.max(1, senderCount + travellerCount),
      totalSenders: Math.max(1, senderCount),
      totalTravellers: Math.max(1, travellerCount),
      pendingKycCount,
      totalParcels: store.parcels.length,
      activeDeliveries,
      completedDeliveries,
      totalTrips: store.trips.length,
      demoRevenueTotal,
    };
  }, [store]);

  const value = useMemo<ParcelkaroDataContextValue>(
    () => ({
      ready,
      store,
      senderProfile,
      travellerProfile,
      userAvatarUri,
      unreadNotificationsCount,
      lastRealtimeEvent,
      adminStats,
      saveUserAvatar,
      removeUserAvatar,
      updateSharedIdentity,
      updateSenderProfile,
      saveSenderAddress,
      deleteSenderAddress,
      updateTravellerProfile,
      updateTravellerKyc,
      toggleTravellerAvailability,
      createBooking,
      cancelParcel,
      publishTrip,
      acceptParcelDelivery,
      declineParcel,
      advanceDelivery,
      recordPayment,
      markNotificationRead,
      markAllNotificationsRead,
      getTrackingForParcel,
      getDeliveryForParcel,
      resetDemoData,
    }),
    [
      acceptParcelDelivery,
      adminStats,
      advanceDelivery,
      cancelParcel,
      createBooking,
      declineParcel,
      deleteSenderAddress,
      getDeliveryForParcel,
      getTrackingForParcel,
      lastRealtimeEvent,
      markAllNotificationsRead,
      markNotificationRead,
      publishTrip,
      ready,
      recordPayment,
      removeUserAvatar,
      resetDemoData,
      saveSenderAddress,
      saveUserAvatar,
      senderProfile,
      store,
      toggleTravellerAvailability,
      travellerProfile,
      unreadNotificationsCount,
      updateSenderProfile,
      updateSharedIdentity,
      updateTravellerKyc,
      updateTravellerProfile,
      userAvatarUri,
    ],
  );

  return (
    <ParcelkaroDataContext.Provider value={value}>
      {children}
    </ParcelkaroDataContext.Provider>
  );
}

export function useParcelkaroData(): ParcelkaroDataContextValue {
  const ctx = useContext(ParcelkaroDataContext);
  if (!ctx) {
    throw new Error('useParcelkaroData must be used inside ParcelkaroDataProvider.');
  }
  return ctx;
}
