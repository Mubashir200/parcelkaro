import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AddressForm,
  AppButton,
  AppCard,
  AppInput,
  ChipSelector,
  DevModeBanner,
  PriceSummaryCard,
  ProgressHeader,
  RouteMapCard,
  StatusBadge,
  ToggleRow,
} from '@/components';
import { OnboardingAssets } from '@/constants/assets';
import {
  DELIVERY_TIMING_OPTIONS,
  DEMO_TRAVELLER_MATCHES,
  PARCEL_CATEGORIES,
  PROHIBITED_ITEMS,
  findCityCoords,
} from '@/constants/domain';
import { useApp } from '@/contexts/AppContext';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import { calculateDistanceKm } from '@/services/locationService';
import { pickImageFromGallery } from '@/services/mediaService';
import { calculateParcelPrice } from '@/services/pricingService';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';
import type { Address, Parcel, ParcelCategory } from '@/types/models';

const TOTAL_STEPS = 9;

const STEP_TITLES = [
  'Pickup Address',
  'Delivery Address',
  'Parcel Information',
  'Parcel Images',
  'Delivery Preferences',
  'Traveller Matching Preview',
  'Estimated Price',
  'Final Review',
  'Booking Confirmed',
] as const;

export default function BookParcelScreen() {
  const { appMode } = useApp();
  const { senderProfile, createBooking } = useParcelkaroData();
  const isDemo = appMode !== 'live';
  const [clientToken] = useState(
    () => `bk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  );

  const [step, setStep] = useState(1);
  const [pickup, setPickup] = useState<Address>(() =>
    senderProfile.address ?? {
      id: `pu-${Date.now()}`,
      label: 'Pickup',
      houseNo: '',
      street: '',
      locality: '',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560001',
      source: 'demo_pin',
    },
  );
  const [destination, setDestination] = useState<Address>(() => ({
    id: `dl-${Date.now()}`,
    label: 'Destination',
    houseNo: '',
    street: '',
    locality: '',
    city: 'Hyderabad',
    state: 'Telangana',
    pinCode: '500001',
    source: 'demo_pin',
  }));
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [category, setCategory] = useState<ParcelCategory>('documents');
  const [description, setDescription] = useState('');
  const [weight, setWeight] = useState('1.5');
  const [lengthCm, setLengthCm] = useState('28');
  const [widthCm, setWidthCm] = useState('20');
  const [heightCm, setHeightCm] = useState('8');
  const [fragile, setFragile] = useState(false);
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [safetyAccepted, setSafetyAccepted] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [timing, setTiming] = useState<string>(DELIVERY_TIMING_OPTIONS[0] ?? 'Flexible (2–4 days)');
  const [pickupInstructions, setPickupInstructions] = useState('');
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  const [preferredTravellerId, setPreferredTravellerId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [createdParcel, setCreatedParcel] = useState<Parcel | null>(null);
  const [error, setError] = useState<string | undefined>();

  const price = useMemo(() => {
    const startCoords = pickup.coordinates ?? findCityCoords(pickup.city || 'Bengaluru');
    const endCoords = destination.coordinates ?? findCityCoords(destination.city || 'Hyderabad');
    const distanceKm = calculateDistanceKm(startCoords, endCoords);
    return calculateParcelPrice({
      distanceKm,
      weightKg: Number(weight) || 1,
      category,
      fragile,
      isIndicative: true,
    });
  }, [category, destination.city, destination.coordinates, fragile, pickup.city, pickup.coordinates, weight]);

  const handleAddImage = async () => {
    const res = await pickImageFromGallery();
    if (res.ok && res.uri) {
      setImages((prev) => [...prev, res.uri!].slice(0, 4));
    } else if (res.error && !res.cancelled) {
      setError(res.error);
    }
  };

  const handleConfirm = async () => {
    if (submitting || createdParcel) return;
    setError(undefined);
    setSubmitting(true);
    try {
      const selectedTraveller = DEMO_TRAVELLER_MATCHES.find(
        (t) => t.id === preferredTravellerId,
      );
      const res = await createBooking({
        pickupAddress: {
          ...pickup,
          coordinates: pickup.coordinates ?? findCityCoords(pickup.city),
        },
        destinationAddress: {
          ...destination,
          coordinates: destination.coordinates ?? findCityCoords(destination.city),
        },
        recipient: {
          name: recipientName.trim(),
          phone: recipientPhone.replace(/\D/g, ''),
          landmark: destination.landmark,
        },
        category,
        description: description.trim(),
        weightKg: Number(weight) || 1,
        dimensions: {
          lengthCm: Number(lengthCm) || 20,
          widthCm: Number(widthCm) || 15,
          heightCm: Number(heightCm) || 5,
        },
        fragile,
        specialInstructions: specialInstructions.trim(),
        pickupInstructions: pickupInstructions.trim(),
        deliveryInstructions: deliveryInstructions.trim(),
        preferredTiming: timing,
        images,
        price,
        preferredTravellerName: selectedTraveller?.name ?? null,
        clientToken,
      });
      if (!res.ok || !res.parcel) {
        setError(res.error ?? 'Booking could not be saved.');
        return;
      }
      setCreatedParcel(res.parcel);
      setStep(9);
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    setError(undefined);
    if (step === 1) {
      if (!pickup.city.trim() || !pickup.locality.trim() || pickup.pinCode.replace(/\D/g, '').length !== 6) {
        return setError('Enter pickup locality, city, and a 6-digit PIN code.');
      }
      return setStep(2);
    }
    if (step === 2) {
      if (!recipientName.trim() || recipientPhone.replace(/\D/g, '').length !== 10) {
        return setError('Enter recipient name and valid 10-digit phone.');
      }
      if (!destination.city.trim() || destination.pinCode.replace(/\D/g, '').length !== 6) {
        return setError('Enter destination city and 6-digit PIN code.');
      }
      return setStep(3);
    }
    if (step === 3) {
      if (!description.trim()) return setError('Describe the parcel contents.');
      const w = Number(weight);
      if (!Number.isFinite(w) || w <= 0 || w > 35) {
        return setError('Weight must be between 0.5 and 35 kg.');
      }
      if (!safetyAccepted) {
        return setError('Confirm the parcel contains no prohibited or hazardous items.');
      }
      return setStep(4);
    }
    if (step >= 4 && step <= 7) {
      return setStep(step + 1);
    }
    if (step === 8) {
      void handleConfirm();
      return;
    }
    if (createdParcel) {
      router.replace({ pathname: '/sender/track', params: { parcelId: createdParcel.id } });
    } else {
      router.replace('/sender/parcels');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ProgressHeader
        currentStep={step}
        totalSteps={TOTAL_STEPS}
        showBack={step > 1 && step < 9}
        onBack={() => setStep((s) => Math.max(1, s - 1))}
        rightLabel={step < 9 ? 'Close' : undefined}
        onRightPress={step < 9 ? () => router.back() : undefined}
      />

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {isDemo ? (
            <View style={styles.bannerWrap}>
              <DevModeBanner modeLabel="DEMO BOOKING · No Real Charges" tone="demo" />
            </View>
          ) : null}

          <View style={styles.headerBlock}>
            <Text style={styles.stepTag}>BOOKING STEP {step} OF {TOTAL_STEPS}</Text>
            <Text style={styles.title}>{STEP_TITLES[step - 1]}</Text>
          </View>

          {step === 1 ? (
            <AppCard style={styles.gapMd}>
              {senderProfile.savedAddresses.length > 0 ? (
                <View style={styles.gapXs}>
                  <Text style={styles.label}>Saved Addresses</Text>
                  <ChipSelector
                    options={senderProfile.savedAddresses.map((a) => ({
                      value: a.id,
                      label: `${a.label} (${a.city})`,
                    }))}
                    selected={[pickup.id]}
                    onToggle={(id) => {
                      const found = senderProfile.savedAddresses.find((a) => a.id === id);
                      if (found) setPickup(found);
                    }}
                  />
                </View>
              ) : null}
              <AddressForm value={pickup} onChange={setPickup} />
            </AppCard>
          ) : null}

          {step === 2 ? (
            <AppCard>
              <AppInput label="Recipient Name *" value={recipientName} onChangeText={setRecipientName} leftIconName="person-outline" />
              <AppInput label="Recipient Phone *" value={recipientPhone} onChangeText={(t) => setRecipientPhone(t.replace(/\D/g, '').slice(0, 10))} keyboardType="phone-pad" maxLength={10} leftIconName="call-outline" />
              <AddressForm value={destination} onChange={setDestination} />
            </AppCard>
          ) : null}

          {step === 3 ? (
            <AppCard style={styles.gapMd}>
              <Text style={styles.label}>Parcel Category</Text>
              <ChipSelector
                options={PARCEL_CATEGORIES.map((c) => ({ value: c.value, label: c.label, icon: c.icon }))}
                selected={[category]}
                onToggle={setCategory}
              />
              <AppInput label="Description *" placeholder="Books, laptop charger, documents..." value={description} onChangeText={setDescription} multiline />
              <AppInput label="Approximate Weight (kg) *" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" leftIconName="scale-outline" />
              <View style={styles.row3}>
                <View style={styles.flex}><AppInput label="L (cm)" value={lengthCm} onChangeText={setLengthCm} keyboardType="number-pad" /></View>
                <View style={styles.flex}><AppInput label="W (cm)" value={widthCm} onChangeText={setWidthCm} keyboardType="number-pad" /></View>
                <View style={styles.flex}><AppInput label="H (cm)" value={heightCm} onChangeText={setHeightCm} keyboardType="number-pad" /></View>
              </View>
              <ToggleRow title="Fragile item" subtitle="Adds careful handling indicator & fee" value={fragile} onValueChange={setFragile} />
              <AppInput label="Special Handling Instructions" value={specialInstructions} onChangeText={setSpecialInstructions} placeholder="Keep upright, avoid rain..." />

              <View style={styles.restrictBox}>
                <Text style={styles.restrictTitle}>Prohibited Items (Not Allowed)</Text>
                {PROHIBITED_ITEMS.map((item) => (
                  <Text key={item} style={styles.restrictItem}>• {item}</Text>
                ))}
              </View>
              <ToggleRow
                title="Safety declaration"
                subtitle="I confirm this parcel does not contain any prohibited or unsafe goods."
                value={safetyAccepted}
                onValueChange={setSafetyAccepted}
              />
            </AppCard>
          ) : null}

          {step === 4 ? (
            <AppCard style={styles.gapMd}>
              <Text style={styles.muted}>Add up to 4 clear photos of your parcel (optional in Demo Mode).</Text>
              <View style={styles.photoGrid}>
                {images.map((uri, idx) => (
                  <View key={`${uri}-${idx}`} style={styles.photoTile}>
                    <Image source={{ uri }} style={styles.photoImg} />
                    <Pressable
                      onPress={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                      style={styles.removeBadge}
                    >
                      <Ionicons name="close" size={14} color={Colors.white} />
                    </Pressable>
                  </View>
                ))}
              </View>
              <AppButton
                label={images.length >= 4 ? 'Maximum 4 Photos Added' : 'Add Parcel Photo'}
                variant="secondary"
                disabled={images.length >= 4}
                onPress={() => void handleAddImage()}
                leftIcon={<Ionicons name="images-outline" size={18} color={Colors.deepPurple} />}
              />
            </AppCard>
          ) : null}

          {step === 5 ? (
            <AppCard style={styles.gapMd}>
              <Text style={styles.label}>Preferred Delivery Timing</Text>
              <ChipSelector
                options={DELIVERY_TIMING_OPTIONS.map((t) => ({ value: t, label: t }))}
                selected={[timing]}
                onToggle={setTiming}
              />
              <AppInput label="Pickup Instructions" value={pickupInstructions} onChangeText={setPickupInstructions} placeholder="Gate code, call before arrival..." />
              <AppInput label="Delivery Instructions" value={deliveryInstructions} onChangeText={setDeliveryInstructions} placeholder="Hand to recipient after OTP..." />
            </AppCard>
          ) : null}

          {step === 6 ? (
            <View style={styles.gapMd}>
              <Text style={styles.muted}>
                {isDemo
                  ? 'Optional: preview fictional demo travellers along similar routes. Your booking will remain open in the Traveller Find Parcels list.'
                  : 'Live traveller availability requires verified accounts on your route.'}
              </Text>
              {isDemo
                ? DEMO_TRAVELLER_MATCHES.map((trv) => {
                    const active = preferredTravellerId === trv.id;
                    return (
                      <Pressable
                        key={trv.id}
                        onPress={() => setPreferredTravellerId(active ? null : trv.id)}
                        style={[styles.matchCard, active && styles.matchCardActive]}
                      >
                        <View style={styles.matchTop}>
                          <Text style={styles.matchName}>{trv.name}</Text>
                          <StatusBadge label="DEMO" tone="orange" />
                        </View>
                        <Text style={styles.muted}>
                          {trv.originCity} → {trv.destinationCity} · {trv.travelMode.toUpperCase()}
                        </Text>
                        <Text style={styles.muted}>
                          {trv.availableCapacityKg} kg avail. · {trv.departureLabel} · ★ {trv.sampleRating} (sample)
                        </Text>
                      </Pressable>
                    );
                  })
                : null}
            </View>
          ) : null}

          {step === 7 ? (
            <View style={styles.gapMd}>
              <RouteMapCard originCity={pickup.city} destinationCity={destination.city} isDemo={isDemo} />
              <PriceSummaryCard price={price} />
            </View>
          ) : null}

          {step === 8 ? (
            <View style={styles.gapMd}>
              <AppCard style={styles.gapXs}>
                <View style={styles.reviewHead}><Text style={styles.label}>Route</Text><Pressable onPress={() => setStep(1)}><Text style={styles.link}>Edit</Text></Pressable></View>
                <Text style={styles.bodyDark}>{pickup.city} ({pickup.pinCode}) → {destination.city} ({destination.pinCode})</Text>
                <Text style={styles.muted}>Recipient: {recipientName} (+91 {recipientPhone})</Text>
              </AppCard>
              <AppCard style={styles.gapXs}>
                <View style={styles.reviewHead}><Text style={styles.label}>Parcel</Text><Pressable onPress={() => setStep(3)}><Text style={styles.link}>Edit</Text></Pressable></View>
                <Text style={styles.bodyDark}>{category} · {weight} kg{fragile ? ' · Fragile' : ''}</Text>
                <Text style={styles.muted}>{description}</Text>
              </AppCard>
              <PriceSummaryCard price={price} />
            </View>
          ) : null}

          {step === 9 && createdParcel ? (
            <AppCard style={styles.confirmCard}>
              <Image source={OnboardingAssets.successBadge} style={styles.confirmImg} resizeMode="contain" />
              <StatusBadge label="DEMO BOOKING CONFIRMED" tone="success" iconName="checkmark-circle" />
              <Text style={styles.refCode}>{createdParcel.reference}</Text>
              <Text style={styles.mutedCenter}>
                Shared immediately with the Traveller Find Parcels screen in Demo Mode!
                Demo Pickup / Delivery OTP: <Text style={styles.bold}>{createdParcel.pickupOtpDemo}</Text>
              </Text>
              <AppButton
                label="Proceed to Demo Payment"
                variant="secondary"
                size="md"
                onPress={() =>
                  router.push({ pathname: '/payments', params: { parcelId: createdParcel.id } })
                }
              />
            </AppCard>
          ) : null}

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={Colors.error} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <View style={styles.footer}>
            <AppButton
              label={
                step === 8
                  ? 'Confirm Demo Booking'
                  : step === 9
                    ? 'Track This Parcel'
                    : 'Continue'
              }
              loading={submitting}
              onPress={handleNext}
              rightIcon={<Ionicons name="arrow-forward" size={18} color={Colors.white} />}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: Spacing.xl, paddingBottom: Spacing.xxl, gap: Spacing.lg },
  bannerWrap: { alignItems: 'center' },
  headerBlock: { gap: 4 },
  stepTag: { ...Typography.micro, color: Colors.primaryPurple },
  title: { ...Typography.title, color: Colors.mainText },
  gapMd: { gap: Spacing.md },
  gapXs: { gap: 4 },
  label: { ...Typography.label, color: Colors.mainText },
  muted: { ...Typography.caption, color: Colors.secondaryText },
  mutedCenter: { ...Typography.caption, color: Colors.secondaryText, textAlign: 'center' },
  bodyDark: { ...Typography.bodyMedium, color: Colors.mainText },
  row3: { flexDirection: 'row', gap: Spacing.sm },
  restrictBox: { backgroundColor: Colors.errorSoft, borderRadius: Radius.md, padding: Spacing.md, gap: 4 },
  restrictTitle: { ...Typography.label, color: Colors.error },
  restrictItem: { ...Typography.caption, color: '#991B1B' },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  photoTile: { width: 92, height: 92, borderRadius: Radius.md, overflow: 'hidden', position: 'relative' },
  photoImg: { width: '100%', height: '100%' },
  removeBadge: { position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: 11, backgroundColor: Colors.error, alignItems: 'center', justifyContent: 'center' },
  matchCard: { backgroundColor: Colors.white, borderRadius: Radius.xl, padding: Spacing.lg, borderWidth: 1.5, borderColor: Colors.border, gap: 4 },
  matchCardActive: { borderColor: Colors.primaryPurple, backgroundColor: '#FAF8FF' },
  matchTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  matchName: { ...Typography.subheading, color: Colors.mainText },
  reviewHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  link: { ...Typography.label, color: Colors.primaryPurple },
  confirmCard: { alignItems: 'center', gap: Spacing.md },
  confirmImg: { width: 150, height: 108 },
  refCode: { ...Typography.display, color: Colors.deepPurple },
  bold: { fontWeight: '800', color: Colors.mainText },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.errorSoft, padding: Spacing.md, borderRadius: Radius.md },
  errorText: { flex: 1, ...Typography.caption, color: Colors.error },
  footer: { marginTop: 'auto', paddingTop: Spacing.sm },
});
