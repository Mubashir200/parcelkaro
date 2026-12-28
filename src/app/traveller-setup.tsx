import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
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
  OtpInput,
  OtpVerifiedCard,
  ProgressHeader,
  StatusBadge,
  ToggleRow,
} from '@/components';
import { FeatureAssets, OnboardingAssets } from '@/constants/assets';
import {
  CITY_PRESETS,
  DEMO_OTP_CODE,
  PARCEL_CATEGORIES,
  TRAVEL_MODES,
  WEEK_DAYS,
} from '@/constants/domain';
import { getTestTravellerPreset } from '@/constants/testAccounts';
import { useApp } from '@/contexts/AppContext';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import { pickImageFromGallery } from '@/services/mediaService';
import {
  TEST_OTP_BANNER_LABEL,
  isTestOtpEnabled,
  sendOtpCode,
  verifyOtpCode,
} from '@/services/otpService';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';
import type { Address, ParcelCategory, TravelMode } from '@/types/models';
import { validateEmail, validateFullName } from '@/utils/validation';

const TOTAL_STEPS = 8;

const EMPTY_ADDRESS: Address = {
  id: 'traveller-home',
  label: 'Home Base',
  houseNo: '',
  street: '',
  locality: '',
  city: '',
  state: '',
  pinCode: '',
  landmark: '',
  source: 'manual',
};

const STEP_META = [
  { title: 'Become a Parcelkaro Traveller', desc: 'Travel along your existing journey and earn carrying eligible parcels.' },
  { title: 'Personal Information', desc: 'Enter your contact details for sender coordination.' },
  { title: 'Phone Verification', desc: 'Verify your mobile number.' },
  { title: 'Travel Profile', desc: 'Tell us how you travel and how much you can carry.' },
  { title: 'Home Address', desc: 'Add your home base address or use foreground GPS.' },
  { title: 'Traveller Preferences', desc: 'Choose distances, categories, and travel days.' },
  { title: 'Review Traveller Profile', desc: 'Check your details before continuing to KYC.' },
  { title: 'Profile Completed', desc: 'Next step: Traveller Demo KYC verification.' },
] as const;

export default function TravellerSetupWizard() {
  const { displayName, displayEmail, liveSession } = useApp();
  const { travellerProfile, updateTravellerProfile } = useParcelkaroData();
  const testOtpActive = isTestOtpEnabled();
  const activeEmail = (displayEmail || liveSession?.user.email || '').trim().toLowerCase();
  const testPreset = getTestTravellerPreset(activeEmail);
  const appliedPresetRef = useRef<string | null>(null);

  const [step, setStep] = useState(
    testPreset
      ? 1
      : Math.min(TOTAL_STEPS, Math.max(1, travellerProfile.setupCompleted ? 1 : travellerProfile.setupStep || 1)),
  );
  const [fullName, setFullName] = useState(testPreset?.fullName ?? (travellerProfile.fullName || displayName));
  const [email, setEmail] = useState(testPreset?.email ?? (travellerProfile.email || displayEmail));
  const [phone, setPhone] = useState(testPreset?.phone ?? travellerProfile.phone);
  const [photoUri, setPhotoUri] = useState<string | null>(travellerProfile.photoUri ?? null);
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(
    testPreset ? false : travellerProfile.phoneVerified,
  );
  const [resendSec, setResendSec] = useState(0);
  const [travelMode, setTravelMode] = useState<TravelMode>(
    testPreset?.travelMode ?? travellerProfile.travelMode,
  );
  const [vehicleType, setVehicleType] = useState(
    testPreset?.vehicleType ?? travellerProfile.vehicleType,
  );
  const [vehicleReg, setVehicleReg] = useState(
    testPreset?.vehicleRegMasked ?? travellerProfile.vehicleRegMasked,
  );
  const [capacity, setCapacity] = useState(
    String(testPreset?.maxCapacityKg ?? travellerProfile.maxCapacityKg),
  );
  const [serviceAreas, setServiceAreas] = useState<string[]>(
    testPreset?.serviceAreas ?? travellerProfile.serviceAreas,
  );
  const [homeAddress, setHomeAddress] = useState<Address>(
    testPreset?.homeAddress ?? travellerProfile.homeAddress ?? EMPTY_ADDRESS,
  );
  const [maxDistance, setMaxDistance] = useState(
    String(testPreset?.maxDeliveryDistanceKm ?? travellerProfile.maxDeliveryDistanceKm),
  );
  const [categories, setCategories] = useState<ParcelCategory[]>(
    testPreset?.preferredCategories ?? travellerProfile.preferredCategories,
  );
  const [days, setDays] = useState<string[]>(
    testPreset?.availableDays ?? travellerProfile.availableDays,
  );
  const [notifUpdates, setNotifUpdates] = useState(travellerProfile.notifications.parcelUpdates);
  const [error, setError] = useState<string | undefined>();
  const [addrErrors, setAddrErrors] = useState<
    Partial<Record<'houseNo' | 'street' | 'locality' | 'city' | 'state' | 'pinCode', string>>
  >({});

  useEffect(() => {
    if (resendSec <= 0) return;
    const t = setTimeout(() => setResendSec((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendSec]);

  useEffect(() => {
    if (!testPreset || appliedPresetRef.current === activeEmail) return;
    appliedPresetRef.current = activeEmail;
    queueMicrotask(() => {
      setFullName(testPreset.fullName);
      setEmail(testPreset.email);
      setPhone(testPreset.phone);
      setTravelMode(testPreset.travelMode);
      setVehicleType(testPreset.vehicleType);
      setVehicleReg(testPreset.vehicleRegMasked);
      setCapacity(String(testPreset.maxCapacityKg));
      setServiceAreas(testPreset.serviceAreas);
      setHomeAddress(testPreset.homeAddress);
      setMaxDistance(String(testPreset.maxDeliveryDistanceKm));
      setCategories(testPreset.preferredCategories);
      setDays(testPreset.availableDays);
      setOtpVerified(false);
      setStep(1);
    });
  }, [activeEmail, testPreset]);

  const modeMeta = TRAVEL_MODES.find((m) => m.value === travelMode) ?? {
    value: 'car' as const,
    label: 'Car',
    defaultCapacityKg: 15,
    maxCapacityKg: 35,
    needsVehicleDetails: true,
    icon: 'car-outline' as const,
  };

  const goStep = async (next: number) => {
    const clamped = Math.max(1, Math.min(TOTAL_STEPS, next));
    setError(undefined);
    setStep(clamped);
    await updateTravellerProfile({ setupStep: clamped });
  };

  const handlePickPhoto = async () => {
    const res = await pickImageFromGallery();
    if (res.ok && res.uri) {
      setPhotoUri(res.uri);
    } else if (res.error && !res.cancelled) {
      setError(res.error);
    }
  };

  const handleSendOtp = () => {
    setError(undefined);
    const res = sendOtpCode(phone);
    if (!res.ok) {
      setError(res.error ?? 'Unable to send OTP right now.');
      return;
    }
    setOtpSent(true);
    setOtp('');
    setResendSec(res.resendSeconds ?? 30);
  };

  const handleVerifyOtp = async () => {
    if (otpVerified) return;
    setError(undefined);
    if (!otpSent) {
      handleSendOtp();
      return;
    }
    const res = verifyOtpCode(otp);
    if (!res.ok) {
      setError(res.error ?? 'OTP verification failed.');
      return;
    }
    setOtpVerified(true);
    await updateTravellerProfile({
      phone: phone.replace(/\D/g, ''),
      phoneVerified: true,
      phoneVerificationMode: 'demo',
    });
  };

  const handleNext = async () => {
    setError(undefined);
    if (step === 1) {
      await goStep(2);
      return;
    }
    if (step === 2) {
      const nCheck = validateFullName(fullName);
      const eCheck = validateEmail(email);
      const digits = phone.replace(/\D/g, '');
      if (!nCheck.valid) return setError(nCheck.error);
      if (!eCheck.valid) return setError(eCheck.error);
      if (digits.length !== 10) return setError('Enter a valid 10-digit mobile number.');
      await updateTravellerProfile({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: digits,
        photoUri,
      });
      await goStep(3);
      return;
    }
    if (step === 3) {
      if (!otpVerified) {
        await handleVerifyOtp();
        return;
      }
      await goStep(4);
      return;
    }
    if (step === 4) {
      const capNum = Number(capacity);
      if (!Number.isFinite(capNum) || capNum <= 0 || capNum > modeMeta.maxCapacityKg) {
        return setError(
          `For ${modeMeta.label}, enter capacity between 0.5 and ${modeMeta.maxCapacityKg} kg.`,
        );
      }
      await updateTravellerProfile({
        travelMode,
        vehicleType: modeMeta.needsVehicleDetails ? vehicleType.trim() : modeMeta.label,
        vehicleRegMasked: modeMeta.needsVehicleDetails ? vehicleReg.trim() : '',
        maxCapacityKg: capNum,
        serviceAreas,
      });
      await goStep(5);
      return;
    }
    if (step === 5) {
      const errs: typeof addrErrors = {};
      if (!homeAddress.houseNo.trim()) errs.houseNo = 'Required';
      if (!homeAddress.street.trim()) errs.street = 'Required';
      if (!homeAddress.locality.trim()) errs.locality = 'Required';
      if (!homeAddress.city.trim()) errs.city = 'Required';
      if (!homeAddress.state.trim()) errs.state = 'Required';
      if (homeAddress.pinCode.replace(/\D/g, '').length !== 6) errs.pinCode = 'Enter 6 digits';
      setAddrErrors(errs);
      if (Object.keys(errs).length > 0) return setError('Please fill all required address fields.');
      await updateTravellerProfile({ homeAddress });
      await goStep(6);
      return;
    }
    if (step === 6) {
      const distNum = Math.max(10, Number(maxDistance) || 200);
      await updateTravellerProfile({
        maxDeliveryDistanceKm: distNum,
        preferredCategories: categories,
        availableDays: days,
        notifications: {
          parcelUpdates: notifUpdates,
          messages: true,
          promotions: false,
        },
      });
      await goStep(7);
      return;
    }
    if (step === 7) {
      await updateTravellerProfile({ setupCompleted: true, setupStep: TOTAL_STEPS });
      setStep(8);
      return;
    }
    router.replace('/traveller-kyc');
  };

  const currentMeta = STEP_META[step - 1] ?? STEP_META[0];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ProgressHeader
        currentStep={step}
        totalSteps={TOTAL_STEPS}
        showBack={step > 1 && step < 8}
        onBack={() => void goStep(step - 1)}
        rightLabel={step === 1 ? 'Exit' : undefined}
        onRightPress={step === 1 ? () => router.replace('/role-selection') : undefined}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.headerBlock}>
            <Text style={styles.stepTag}>STEP {step} OF {TOTAL_STEPS}</Text>
            <Text style={styles.title}>{currentMeta.title}</Text>
            <Text style={styles.subtitle}>{currentMeta.desc}</Text>
          </View>

          {step === 1 ? (
            <AppCard style={styles.centerCard}>
              <Image source={OnboardingAssets.traveller} style={styles.heroImage} resizeMode="contain" />
              <Text style={styles.cardBody}>
                Register as a Traveller, specify your transport mode & carrying capacity, then complete the simulated KYC walkthrough.
              </Text>
              <View style={styles.infoList}>
                {['Separate profile from Sender account', 'Mode-based carrying capacity limits', 'Demo KYC required before Traveller dashboard'].map((item) => (
                  <View key={item} style={styles.infoRow}>
                    <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
                    <Text style={styles.infoText}>{item}</Text>
                  </View>
                ))}
              </View>
            </AppCard>
          ) : null}

          {step === 2 ? (
            <AppCard>
              <View style={styles.photoRow}>
                <Pressable onPress={() => void handlePickPhoto()} style={styles.avatarBtn}>
                  {photoUri ? (
                    <Image source={{ uri: photoUri }} style={styles.avatar} />
                  ) : (
                    <Ionicons name="camera-outline" size={24} color={Colors.primaryPurple} />
                  )}
                </Pressable>
                <View style={styles.flex}>
                  <Text style={styles.label}>Traveller Photo (Optional)</Text>
                  <Text style={styles.muted}>Shown on matched demo parcel cards.</Text>
                </View>
              </View>
              <AppInput label="Full Name *" value={fullName} onChangeText={setFullName} leftIconName="person-outline" />
              <AppInput label="Email Address *" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" leftIconName="mail-outline" />
              <AppInput label="Mobile Number *" value={phone} onChangeText={(t) => setPhone(t.replace(/\D/g, '').slice(0, 10))} keyboardType="phone-pad" maxLength={10} leftIconName="call-outline" />
            </AppCard>
          ) : null}

          {step === 3 ? (
            otpVerified ? (
              <OtpVerifiedCard
                phone={phone}
                isDemo={testOtpActive}
                onContinue={() => void goStep(4)}
                continueLabel="Continue to Travel Profile"
              />
            ) : (
              <AppCard style={styles.centerCard}>
                <Image source={FeatureAssets.otpPhoneLock} style={styles.otpImage} resizeMode="contain" />
                <StatusBadge
                  label={testOtpActive ? TEST_OTP_BANNER_LABEL : 'LIVE PHONE VERIFICATION'}
                  tone={testOtpActive ? 'orange' : 'info'}
                  iconName="shield-outline"
                />
                <View style={styles.phoneDisplayRow}>
                  <Text style={styles.phoneText}>+91 {phone || 'XXXXXXXXXX'}</Text>
                  <Pressable onPress={() => void goStep(2)}>
                    <Text style={styles.link}>Edit</Text>
                  </Pressable>
                </View>
                {testOtpActive ? (
                  <Text style={styles.demoHint}>Test OTP: {DEMO_OTP_CODE} (no SMS sent)</Text>
                ) : null}
                {!otpSent ? (
                  <AppButton label="Send OTP to Verify" size="md" onPress={handleSendOtp} />
                ) : (
                  <View style={styles.otpWrap}>
                    <OtpInput value={otp} onChange={setOtp} />
                    <Pressable disabled={resendSec > 0} onPress={handleSendOtp} style={styles.resendBtn}>
                      <Text style={styles.link}>{resendSec > 0 ? `Resend in ${resendSec}s` : 'Resend OTP'}</Text>
                    </Pressable>
                  </View>
                )}
              </AppCard>
            )
          ) : null}

          {step === 4 ? (
            <AppCard style={styles.gapMd}>
              <Text style={styles.label}>Preferred Travel Mode</Text>
              <ChipSelector
                options={TRAVEL_MODES.map((m) => ({ value: m.value, label: m.label, icon: m.icon }))}
                selected={[travelMode]}
                onToggle={(nextMode) => {
                  setTravelMode(nextMode);
                  const found = TRAVEL_MODES.find((m) => m.value === nextMode);
                  if (found) setCapacity(String(found.defaultCapacityKg));
                }}
              />
              {modeMeta.needsVehicleDetails ? (
                <>
                  <AppInput label="Vehicle Type" placeholder="Sedan, Hatchback, Scooter..." value={vehicleType} onChangeText={setVehicleType} leftIconName="car-outline" />
                  <AppInput label="Registration (Optional)" placeholder="e.g. MH-01-AB-1234" value={vehicleReg} onChangeText={setVehicleReg} leftIconName="card-outline" />
                </>
              ) : null}
              <AppInput
                label={`Max Carrying Capacity (kg) — max ${modeMeta.maxCapacityKg} kg for ${modeMeta.label}`}
                value={capacity}
                onChangeText={setCapacity}
                keyboardType="decimal-pad"
                leftIconName="scale-outline"
              />
              <Text style={styles.label}>Preferred Service Areas</Text>
              <ChipSelector
                options={CITY_PRESETS.slice(0, 8).map((c) => ({ value: c.name, label: c.name }))}
                selected={serviceAreas}
                onToggle={(city) =>
                  setServiceAreas((prev) =>
                    prev.includes(city) ? prev.filter((c) => c !== city) : [...prev, city],
                  )
                }
              />
            </AppCard>
          ) : null}

          {step === 5 ? (
            <AppCard>
              <AddressForm value={homeAddress} onChange={setHomeAddress} errors={addrErrors} showLabelField />
            </AppCard>
          ) : null}

          {step === 6 ? (
            <AppCard style={styles.gapMd}>
              <AppInput label="Preferred Max Delivery Distance (km)" value={maxDistance} onChangeText={(t) => setMaxDistance(t.replace(/\D/g, ''))} keyboardType="number-pad" leftIconName="navigate-outline" />
              <Text style={styles.label}>Parcel Categories Accepted</Text>
              <ChipSelector
                options={PARCEL_CATEGORIES.map((c) => ({ value: c.value, label: c.label, icon: c.icon }))}
                selected={categories}
                onToggle={(cat) =>
                  setCategories((prev) =>
                    prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
                  )
                }
              />
              <Text style={styles.label}>Available Travel Days</Text>
              <ChipSelector
                options={WEEK_DAYS.map((d) => ({ value: d, label: d }))}
                selected={days}
                onToggle={(d) =>
                  setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]))
                }
              />
              <ToggleRow title="Delivery request notifications" subtitle="Alerts when matching parcels appear" value={notifUpdates} onValueChange={setNotifUpdates} />
            </AppCard>
          ) : null}

          {step === 7 ? (
            <View style={styles.gapMd}>
              <AppCard style={styles.gapXs}>
                <View style={styles.reviewHead}><Text style={styles.label}>Personal</Text><Pressable onPress={() => void goStep(2)}><Text style={styles.link}>Edit</Text></Pressable></View>
                <Text style={styles.bodyDark}>{fullName} · {email}</Text>
                <Text style={styles.muted}>+91 {phone} {otpVerified ? '(Demo Verified)' : ''}</Text>
              </AppCard>
              <AppCard style={styles.gapXs}>
                <View style={styles.reviewHead}><Text style={styles.label}>Travel Profile</Text><Pressable onPress={() => void goStep(4)}><Text style={styles.link}>Edit</Text></Pressable></View>
                <Text style={styles.bodyDark}>{modeMeta.label} · Max {capacity} kg</Text>
                <Text style={styles.muted}>Areas: {serviceAreas.join(', ') || 'Any'}</Text>
              </AppCard>
              <AppCard style={styles.gapXs}>
                <View style={styles.reviewHead}><Text style={styles.label}>Home Base</Text><Pressable onPress={() => void goStep(5)}><Text style={styles.link}>Edit</Text></Pressable></View>
                <Text style={styles.muted}>{homeAddress.houseNo}, {homeAddress.locality}, {homeAddress.city} - {homeAddress.pinCode}</Text>
              </AppCard>
            </View>
          ) : null}

          {step === 8 ? (
            <AppCard style={styles.centerCard}>
              <Image source={OnboardingAssets.verifiedShield} style={styles.heroImage} resizeMode="contain" />
              <StatusBadge label="PROFILE COMPLETED" tone="success" iconName="checkmark-circle" />
              <Text style={styles.cardBody}>
                Your Traveller profile is saved. Complete the simulated Demo KYC walkthrough next to explore the Traveller Dashboard.
              </Text>
            </AppCard>
          ) : null}

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={Colors.error} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {!(step === 3 && otpVerified) ? (
            <View style={styles.footer}>
              <AppButton
                label={
                  step === 1
                    ? 'Start Registration'
                    : step === 3
                      ? otpSent
                        ? 'Verify OTP'
                        : 'Send OTP'
                      : step === 7
                        ? 'Save Traveller Profile'
                        : step === 8
                          ? 'Continue to KYC Setup'
                          : 'Continue'
                }
                onPress={() => void handleNext()}
                rightIcon={<Ionicons name="arrow-forward" size={18} color={Colors.white} />}
              />
            </View>
          ) : null}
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
  subtitle: { ...Typography.body, color: Colors.secondaryText },
  centerCard: { alignItems: 'center', gap: Spacing.md },
  heroImage: { width: 195, height: 135 },
  otpImage: { width: 145, height: 100 },
  cardBody: { ...Typography.body, color: Colors.secondaryText, textAlign: 'center' },
  infoList: { width: '100%', gap: Spacing.sm },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  infoText: { ...Typography.bodyMedium, color: Colors.mainText, flex: 1 },
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.lg },
  avatarBtn: { width: 62, height: 62, borderRadius: Radius.pill, backgroundColor: Colors.lightLavender, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  avatar: { width: 62, height: 62 },
  label: { ...Typography.label, color: Colors.mainText },
  muted: { ...Typography.caption, color: Colors.secondaryText },
  bodyDark: { ...Typography.bodyMedium, color: Colors.mainText },
  phoneText: { ...Typography.heading, color: Colors.mainText },
  phoneDisplayRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  demoHint: { ...Typography.caption, color: '#92400E', backgroundColor: Colors.orangeSoft, paddingHorizontal: Spacing.md, paddingVertical: 6, borderRadius: Radius.md, fontWeight: '700' },
  otpWrap: { width: '100%', gap: Spacing.sm },
  resendBtn: { alignItems: 'center', paddingTop: Spacing.xs },
  link: { ...Typography.label, color: Colors.primaryPurple },
  gapMd: { gap: Spacing.md },
  gapXs: { gap: 4 },
  reviewHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.errorSoft, padding: Spacing.md, borderRadius: Radius.md },
  errorText: { flex: 1, ...Typography.caption, color: Colors.error },
  footer: { marginTop: 'auto', paddingTop: Spacing.sm },
});
