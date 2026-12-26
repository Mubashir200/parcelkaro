import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AppButton,
  AppCard,
  AppInput,
  ChipSelector,
  DateTimeField,
  DevModeBanner,
  ProgressHeader,
  RouteMapCard,
  ToggleRow,
} from '@/components';
import { CITY_PRESETS, PARCEL_CATEGORIES, TRAVEL_MODES } from '@/constants/domain';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import { formatINR } from '@/services/pricingService';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';
import type { ParcelCategory, TravelMode } from '@/types/models';

const TOTAL_STEPS = 8;
const TITLES = [
  'Starting Location',
  'Destination',
  'Travel Date & Time',
  'Transport Details',
  'Parcel Preferences',
  'Route Preview',
  'Carrying Fee',
  'Review & Publish Demo Trip',
] as const;

export default function AddTripWizard() {
  const { travellerProfile, publishTrip } = useParcelkaroData();

  const [step, setStep] = useState(1);
  const [originCity, setOriginCity] = useState(travellerProfile.homeAddress?.city || 'Bengaluru');
  const [originAddress, setOriginAddress] = useState('Central Hub / Landmark');
  const [destCity, setDestCity] = useState('Hyderabad');
  const [destAddress, setDestAddress] = useState('Drop Point / Landmark');
  const [departureIso, setDepartureIso] = useState(
    () => new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
  );
  const [arrivalIso, setArrivalIso] = useState(
    () => new Date(Date.now() + 32 * 3600 * 1000).toISOString(),
  );
  const [travelMode, setTravelMode] = useState<TravelMode>(travellerProfile.travelMode);
  const [vehicleType, setVehicleType] = useState(travellerProfile.vehicleType || 'Car');
  const [maxCapacity, setMaxCapacity] = useState(String(travellerProfile.maxCapacityKg || 12));
  const [availCapacity, setAvailCapacity] = useState(String(travellerProfile.maxCapacityKg || 10));
  const [acceptedCats, setAcceptedCats] = useState<ParcelCategory[]>(travellerProfile.preferredCategories);
  const [acceptsFragile, setAcceptsFragile] = useState(false);
  const [fee, setFee] = useState('300');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  const handlePublish = async () => {
    setError(undefined);
    setSaving(true);
    try {
      const res = await publishTrip({
        originCity: originCity.trim(),
        originAddress: originAddress.trim(),
        destinationCity: destCity.trim(),
        destinationAddress: destAddress.trim(),
        departureIso,
        arrivalIso,
        travelMode,
        vehicleType: vehicleType.trim(),
        maxCapacityKg: Number(maxCapacity) || 10,
        availableCapacityKg: Number(availCapacity) || 8,
        acceptedCategories: acceptedCats,
        acceptsFragile,
        suggestedFee: Number(fee) || 250,
        notes: notes.trim(),
      });
      if (!res.ok) {
        setError(res.error ?? 'Could not publish trip.');
        return;
      }
      router.replace('/traveller/trips');
    } finally {
      setSaving(false);
    }
  };

  const handleNext = () => {
    setError(undefined);
    if (step === 1 && !originCity.trim()) return setError('Enter your starting city.');
    if (step === 2) {
      if (!destCity.trim()) return setError('Enter your destination city.');
      if (destCity.trim().toLowerCase() === originCity.trim().toLowerCase()) {
        return setError('Destination city should differ from starting city.');
      }
    }
    if (step === 3) {
      if (new Date(arrivalIso).getTime() <= new Date(departureIso).getTime()) {
        return setError('Estimated arrival must be AFTER departure time.');
      }
    }
    if (step === 4) {
      const maxC = Number(maxCapacity);
      const avC = Number(availCapacity);
      if (!Number.isFinite(maxC) || maxC <= 0 || avC <= 0 || avC > maxC) {
        return setError('Available capacity must be positive and not exceed max capacity.');
      }
    }
    if (step < TOTAL_STEPS) {
      setStep((s) => s + 1);
      return;
    }
    void handlePublish();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ProgressHeader
        currentStep={step}
        totalSteps={TOTAL_STEPS}
        showBack={step > 1}
        onBack={() => setStep((s) => Math.max(1, s - 1))}
        rightLabel="Close"
        onRightPress={() => router.back()}
      />

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.bannerWrap}>
            <DevModeBanner modeLabel="DEMO TRIP · Published Locally" tone="demo" />
          </View>
          <View style={styles.headerBlock}>
            <Text style={styles.stepTag}>TRIP STEP {step} OF {TOTAL_STEPS}</Text>
            <Text style={styles.title}>{TITLES[step - 1]}</Text>
          </View>

          {step === 1 ? (
            <AppCard style={styles.gapMd}>
              <ChipSelector
                options={CITY_PRESETS.slice(0, 8).map((c) => ({ value: c.name, label: c.name }))}
                selected={[originCity]}
                onToggle={setOriginCity}
              />
              <AppInput label="Starting City *" value={originCity} onChangeText={setOriginCity} leftIconName="location-outline" />
              <AppInput label="Pickup Hub / Landmark" value={originAddress} onChangeText={setOriginAddress} leftIconName="flag-outline" />
            </AppCard>
          ) : null}

          {step === 2 ? (
            <AppCard style={styles.gapMd}>
              <ChipSelector
                options={CITY_PRESETS.slice(0, 8).map((c) => ({ value: c.name, label: c.name }))}
                selected={[destCity]}
                onToggle={setDestCity}
              />
              <AppInput label="Destination City *" value={destCity} onChangeText={setDestCity} leftIconName="location-outline" />
              <AppInput label="Drop Hub / Landmark" value={destAddress} onChangeText={setDestAddress} leftIconName="flag-outline" />
            </AppCard>
          ) : null}

          {step === 3 ? (
            <AppCard>
              <DateTimeField label="Departure Date & Time" valueIso={departureIso} onChangeIso={setDepartureIso} />
              <DateTimeField label="Estimated Arrival Date & Time" valueIso={arrivalIso} onChangeIso={setArrivalIso} />
            </AppCard>
          ) : null}

          {step === 4 ? (
            <AppCard style={styles.gapMd}>
              <Text style={styles.label}>Travel Mode</Text>
              <ChipSelector
                options={TRAVEL_MODES.map((m) => ({ value: m.value, label: m.label, icon: m.icon }))}
                selected={[travelMode]}
                onToggle={setTravelMode}
              />
              <AppInput label="Vehicle / Service Type" value={vehicleType} onChangeText={setVehicleType} leftIconName="car-outline" />
              <View style={styles.row2}>
                <View style={styles.flex}><AppInput label="Max Cap (kg)" value={maxCapacity} onChangeText={setMaxCapacity} keyboardType="decimal-pad" /></View>
                <View style={styles.flex}><AppInput label="Available (kg)" value={availCapacity} onChangeText={setAvailCapacity} keyboardType="decimal-pad" /></View>
              </View>
            </AppCard>
          ) : null}

          {step === 5 ? (
            <AppCard style={styles.gapMd}>
              <Text style={styles.label}>Accepted Parcel Categories</Text>
              <ChipSelector
                options={PARCEL_CATEGORIES.map((c) => ({ value: c.value, label: c.label, icon: c.icon }))}
                selected={acceptedCats}
                onToggle={(cat) =>
                  setAcceptedCats((prev) =>
                    prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
                  )
                }
              />
              <ToggleRow title="Accept fragile parcels" subtitle="Requires careful storage during transit" value={acceptsFragile} onValueChange={setAcceptsFragile} />
              <AppInput label="Additional Notes (Optional)" value={notes} onChangeText={setNotes} placeholder="Meet near station exit..." />
            </AppCard>
          ) : null}

          {step === 6 ? (
            <RouteMapCard originCity={originCity} destinationCity={destCity} isDemo />
          ) : null}

          {step === 7 ? (
            <AppCard style={styles.gapMd}>
              <Text style={styles.muted}>Suggested carrying fee is indicative only. Final payout settlement requires payment gateway integration.</Text>
              <ChipSelector
                options={['180', '280', '400', '550'].map((v) => ({ value: v, label: `₹${v}` }))}
                selected={[fee]}
                onToggle={setFee}
              />
              <AppInput label="Suggested Demo Carrying Fee (₹)" value={fee} onChangeText={(t) => setFee(t.replace(/\D/g, ''))} keyboardType="number-pad" leftIconName="cash-outline" />
            </AppCard>
          ) : null}

          {step === 8 ? (
            <AppCard style={styles.gapSm}>
              <Text style={styles.reviewHead}>{originCity} → {destCity}</Text>
              <Text style={styles.muted}>Mode: {travelMode.toUpperCase()} · {vehicleType}</Text>
              <Text style={styles.muted}>Capacity: {availCapacity} / {maxCapacity} kg</Text>
              <Text style={styles.muted}>Categories: {acceptedCats.join(', ')}</Text>
              <Text style={styles.feeHighlight}>Suggested Demo Fee: {formatINR(Number(fee) || 0)}</Text>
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
              label={step === TOTAL_STEPS ? 'Publish Demo Trip' : 'Continue'}
              loading={saving}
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
  gapSm: { gap: Spacing.xs },
  label: { ...Typography.label, color: Colors.mainText },
  muted: { ...Typography.caption, color: Colors.secondaryText },
  row2: { flexDirection: 'row', gap: Spacing.md },
  reviewHead: { ...Typography.heading, color: Colors.mainText },
  feeHighlight: { ...Typography.subheading, color: Colors.primaryPurple, marginTop: Spacing.xs },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.errorSoft, padding: Spacing.md, borderRadius: Radius.md },
  errorText: { flex: 1, ...Typography.caption, color: Colors.error },
  footer: { marginTop: 'auto', paddingTop: Spacing.sm },
});
