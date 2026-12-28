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
  DateOfBirthPicker,
  OtpInput,
  OtpVerifiedCard,
  ProgressHeader,
  StatusBadge,
  ToggleRow,
} from '@/components';
import { FeatureAssets, OnboardingAssets } from '@/constants/assets';
import { DEMO_OTP_CODE, PARCEL_CATEGORIES } from '@/constants/domain';
import { ROUTES } from '@/constants/routes';
import { getTestSenderPreset } from '@/constants/testAccounts';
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
import type { Address, ContactPreference, ParcelCategory } from '@/types/models';
import { validateEmail, validateFullName } from '@/utils/validation';

const TOTAL_STEPS = 7;

const EMPTY_ADDRESS: Address = {
  id: 'sender-primary',
  label: 'Home',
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
  { title: 'Complete Your Sender Profile', desc: '7 quick steps to start sending parcels safely.' },
  { title: 'Personal Information', desc: 'Confirm your basic contact details.' },
  { title: 'Phone Verification', desc: 'Verify your mobile number for pickup coordination.' },
  { title: 'Your Pickup Address', desc: 'Add your default pickup address or use GPS.' },
  { title: 'Profile Preferences', desc: 'Optional preferences you can change anytime.' },
  { title: 'Review Sender Profile', desc: 'Double-check everything before finishing.' },
  { title: 'Sender Profile Completed', desc: 'Your sender setup is saved and ready.' },
] as const;

export default function SenderSetupWizard() {
  const { displayName, displayEmail, liveSession } = useApp();
  const { senderProfile, updateSenderProfile, saveSenderAddress } = useParcelkaroData();
  const testOtpActive = isTestOtpEnabled();
  const activeEmail = (displayEmail || liveSession?.user.email || '').trim().toLowerCase();
  const testPreset = getTestSenderPreset(activeEmail);
  const appliedPresetRef = useRef<string | null>(null);

  const [step, setStep] = useState(
    testPreset
      ? 1
      : Math.min(TOTAL_STEPS, Math.max(1, senderProfile.setupCompleted ? 1 : senderProfile.setupStep || 1)),
  );
  const [fullName, setFullName] = useState(testPreset?.fullName ?? (senderProfile.fullName || displayName));
  const [email, setEmail] = useState(testPreset?.email ?? (senderProfile.email || displayEmail));
  const [phone, setPhone] = useState(testPreset?.phone ?? senderProfile.phone);
  const [photoUri, setPhotoUri] = useState<string | null>(senderProfile.photoUri ?? null);
  const [dob, setDob] = useState(testPreset?.dateOfBirth ?? (senderProfile.dateOfBirth ?? ''));
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(
    testPreset ? false : senderProfile.phoneVerified,
  );
  const [resendSec, setResendSec] = useState(0);
  const [address, setAddress] = useState<Address>(
    testPreset?.address ?? senderProfile.address ?? EMPTY_ADDRESS,
  );
  const [categories, setCategories] = useState<ParcelCategory[]>(
    testPreset?.preferredCategories ?? senderProfile.preferredCategories,
  );
  const [contactPref, setContactPref] = useState<ContactPreference>(
    testPreset?.contactPreference ?? senderProfile.contactPreference,
  );
  const [notifUpdates, setNotifUpdates] = useState(senderProfile.notifications.parcelUpdates);
  const [notifMessages, setNotifMessages] = useState(senderProfile.notifications.messages);
  const [notifPromos, setNotifPromos] = useState(senderProfile.notifications.promotions);
  const [error, setError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);
  const navigatingRef = useRef(false);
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
      setDob(testPreset.dateOfBirth);
      setAddress(testPreset.address);
      setCategories(testPreset.preferredCategories);
      setContactPref(testPreset.contactPreference);
      setOtpVerified(false);
      setStep(1);
    });
  }, [activeEmail, testPreset]);

  const goStep = async (next: number) => {
    const clamped = Math.max(1, Math.min(TOTAL_STEPS, next));
    setError(undefined);
    setStep(clamped);
    await updateSenderProfile({ setupStep: clamped });
  };

  const handlePickPhoto = async () => {
    const res = await pickImageFromGallery();
    if (res.ok && res.uri) {
      setPhotoUri(res.uri);
      await updateSenderProfile({ photoUri: res.uri });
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
    await updateSenderProfile({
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
      const phoneDigits = phone.replace(/\D/g, '');
      if (!nCheck.valid) {
        setError(nCheck.error);
        return;
      }
      if (!eCheck.valid) {
        setError(eCheck.error);
        return;
      }
      if (phoneDigits.length !== 10) {
        setError('Please enter a valid 10-digit Indian mobile number.');
        return;
      }
      await updateSenderProfile({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phoneDigits,
        photoUri,
        dateOfBirth: dob.trim(),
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
      const errs: typeof addrErrors = {};
      if (!address.houseNo.trim()) errs.houseNo = 'Required';
      if (!address.street.trim()) errs.street = 'Required';
      if (!address.locality.trim()) errs.locality = 'Required';
      if (!address.city.trim()) errs.city = 'Required';
      if (!address.state.trim()) errs.state = 'Required';
      if (address.pinCode.replace(/\D/g, '').length !== 6) errs.pinCode = 'Enter 6 digits';
      setAddrErrors(errs);
      if (Object.keys(errs).length > 0) {
        setError('Please complete all required address fields.');
        return;
      }
      const saved: Address = {
        ...address,
        id: address.id || `addr-${Date.now()}`,
        label: address.label || 'Home',
      };
      setAddress(saved);
      await saveSenderAddress(saved, true);
      await goStep(5);
      return;
    }
    if (step === 5) {
      await updateSenderProfile({
        preferredCategories: categories,
        contactPreference: contactPref,
        notifications: {
          parcelUpdates: notifUpdates,
          messages: notifMessages,
          promotions: notifPromos,
        },
      });
      await goStep(6);
      return;
    }
    if (step === 6) {
      if (saving) return;
      setSaving(true);
      try {
        await updateSenderProfile({
          setupCompleted: true,
          setupStep: TOTAL_STEPS,
        });
        setStep(7);
      } catch {
        setError('Could not save your sender profile. Please try again.');
      } finally {
        setSaving(false);
      }
      return;
    }
    if (step === 7) {
      if (navigatingRef.current) return;
      navigatingRef.current = true;
      router.replace(ROUTES.senderHome);
    }
  };

  const toggleCategory = (cat: ParcelCategory) => {
    setCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  };

  const currentMeta = STEP_META[step - 1] ?? STEP_META[0];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ProgressHeader
        currentStep={step}
        totalSteps={TOTAL_STEPS}
        showBack={step > 1 && step < 7}
        onBack={() => void goStep(step - 1)}
        rightLabel={step === 5 ? 'Skip' : step === 1 ? 'Exit' : undefined}
        onRightPress={
          step === 5
            ? () => void goStep(6)
            : step === 1
              ? () => router.replace('/role-selection')
              : undefined
        }
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerBlock}>
            <Text style={styles.stepTag}>STEP {step} OF {TOTAL_STEPS}</Text>
            <Text style={styles.title}>{currentMeta.title}</Text>
            <Text style={styles.subtitle}>{currentMeta.desc}</Text>
          </View>

          {step === 1 ? (
            <AppCard style={styles.centerCard}>
              <Image
                source={OnboardingAssets.sendParcel}
                style={styles.heroImage}
                resizeMode="contain"
              />
              <Text style={styles.cardBody}>
                Let&apos;s set up your profile so you can send parcels safely and conveniently.
              </Text>
              <View style={styles.infoList}>
                {['Personal & phone verification', 'Default pickup address (or GPS)', 'Optional parcel & alert preferences'].map((line) => (
                  <View key={line} style={styles.infoRow}>
                    <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
                    <Text style={styles.infoText}>{line}</Text>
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
                <View style={styles.photoCopy}>
                  <Text style={styles.photoTitle}>Profile Photo (Optional)</Text>
                  <Text style={styles.photoDesc}>Tap to choose a photo from your device.</Text>
                </View>
              </View>

              <AppInput
                label="Full Name *"
                value={fullName}
                onChangeText={setFullName}
                placeholder="Your full name"
                leftIconName="person-outline"
              />
              <AppInput
                label="Email Address *"
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                leftIconName="mail-outline"
              />
              <AppInput
                label="Mobile Number *"
                value={phone}
                onChangeText={(t) => setPhone(t.replace(/\D/g, '').slice(0, 10))}
                placeholder="10-digit mobile number"
                keyboardType="phone-pad"
                maxLength={10}
                leftIconName="call-outline"
              />
              <DateOfBirthPicker
                label="Date of Birth (Optional)"
                value={dob}
                onChange={setDob}
                placeholder="Choose your date of birth"
                optional
              />
            </AppCard>
          ) : null}

          {step === 3 ? (
            otpVerified ? (
              <OtpVerifiedCard
                phone={phone}
                isDemo={testOtpActive}
                onContinue={() => void goStep(4)}
                continueLabel="Continue to Pickup Address"
              />
            ) : (
              <AppCard style={styles.otpCard}>
                <Image
                  source={FeatureAssets.otpPhoneLock}
                  style={styles.otpImage}
                  resizeMode="contain"
                />
                <StatusBadge
                  label={testOtpActive ? TEST_OTP_BANNER_LABEL : 'LIVE PHONE VERIFICATION'}
                  tone={testOtpActive ? 'orange' : 'info'}
                  iconName="shield-outline"
                />
                <View style={styles.phoneDisplayRow}>
                  <Text style={styles.phoneDisplay}>+91 {phone || 'XXXXXXXXXX'}</Text>
                  <Pressable onPress={() => void goStep(2)}>
                    <Text style={styles.editLink}>Edit</Text>
                  </Pressable>
                </View>

                {testOtpActive ? (
                  <Text style={styles.demoOtpHint}>
                    Test OTP: <Text style={styles.bold}>{DEMO_OTP_CODE}</Text> (no SMS sent)
                  </Text>
                ) : null}

                {!otpSent ? (
                  <AppButton
                    label="Send OTP to Verify"
                    size="md"
                    onPress={handleSendOtp}
                  />
                ) : (
                  <View style={styles.otpInputWrap}>
                    <OtpInput value={otp} onChange={setOtp} />
                    <View style={styles.resendRow}>
                      <Pressable disabled={resendSec > 0} onPress={handleSendOtp}>
                        <Text style={[styles.editLink, resendSec > 0 && styles.disabledLink]}>
                          {resendSec > 0 ? `Resend OTP in ${resendSec}s` : 'Resend OTP'}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                )}
              </AppCard>
            )
          ) : null}

          {step === 4 ? (
            <AppCard>
              <AddressForm
                value={address}
                onChange={setAddress}
                errors={addrErrors}
                showLabelField
              />
            </AppCard>
          ) : null}

          {step === 5 ? (
            <AppCard style={styles.prefCard}>
              <Text style={styles.sectionLabel}>Preferred Parcel Categories</Text>
              <ChipSelector
                options={PARCEL_CATEGORIES.map((c) => ({ value: c.value, label: c.label, icon: c.icon }))}
                selected={categories}
                onToggle={toggleCategory}
              />

              <Text style={[styles.sectionLabel, styles.sectionGap]}>Preferred Contact Method</Text>
              <ChipSelector
                options={[
                  { value: 'in_app', label: 'In-App Chat', icon: 'chatbubble-outline' },
                  { value: 'phone', label: 'Phone Call', icon: 'call-outline' },
                  { value: 'email', label: 'Email', icon: 'mail-outline' },
                ]}
                selected={[contactPref]}
                onToggle={(v) => setContactPref(v)}
              />

              <Text style={[styles.sectionLabel, styles.sectionGap]}>Notifications</Text>
              <ToggleRow
                title="Parcel status updates"
                subtitle="Pickup, transit, and delivery alerts"
                value={notifUpdates}
                onValueChange={setNotifUpdates}
              />
              <ToggleRow
                title="Traveller messages"
                subtitle="Alerts when a traveller reaches out"
                value={notifMessages}
                onValueChange={setNotifMessages}
              />
              <ToggleRow
                title="Tips & offers"
                subtitle="Occasional Parcelkaro updates"
                value={notifPromos}
                onValueChange={setNotifPromos}
              />
            </AppCard>
          ) : null}

          {step === 6 ? (
            <View style={styles.reviewList}>
              <AppCard style={styles.reviewCard}>
                <View style={styles.reviewHead}>
                  <Text style={styles.reviewTitle}>Personal Details</Text>
                  <Pressable onPress={() => void goStep(2)}>
                    <Text style={styles.editLink}>Edit</Text>
                  </Pressable>
                </View>
                <Text style={styles.reviewLine}>{fullName}</Text>
                <Text style={styles.reviewSub}>{email}</Text>
                <Text style={styles.reviewSub}>
                  +91 {phone} {otpVerified ? '(Demo Verified)' : '(Unverified)'}
                </Text>
              </AppCard>

              <AppCard style={styles.reviewCard}>
                <View style={styles.reviewHead}>
                  <Text style={styles.reviewTitle}>Default Pickup Address</Text>
                  <Pressable onPress={() => void goStep(4)}>
                    <Text style={styles.editLink}>Edit</Text>
                  </Pressable>
                </View>
                <Text style={styles.reviewLine}>
                  {address.houseNo}, {address.street}, {address.locality}
                </Text>
                <Text style={styles.reviewSub}>
                  {address.city}, {address.state} - {address.pinCode}
                </Text>
              </AppCard>

              <AppCard style={styles.reviewCard}>
                <View style={styles.reviewHead}>
                  <Text style={styles.reviewTitle}>Preferences</Text>
                  <Pressable onPress={() => void goStep(5)}>
                    <Text style={styles.editLink}>Edit</Text>
                  </Pressable>
                </View>
                <Text style={styles.reviewSub}>
                  Categories: {categories.length > 0 ? categories.join(', ') : 'None selected'}
                </Text>
                <Text style={styles.reviewSub}>Contact: {contactPref.replace('_', ' ')}</Text>
              </AppCard>

              <Text style={styles.confirmNote}>
                By continuing, you confirm your profile details are accurate for your Parcelkaro
                sender profile.
              </Text>
            </View>
          ) : null}

          {step === 7 ? (
            <AppCard style={styles.centerCard}>
              <Image
                source={OnboardingAssets.successBadge}
                style={styles.heroImage}
                resizeMode="contain"
              />
              <StatusBadge
                label="SENDER SETUP COMPLETE"
                tone="success"
                iconName="checkmark-circle"
              />
              <Text style={styles.cardBody}>
                Your sender profile is saved. Returning with the Sender role will take you
                straight to your dashboard.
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
                    ? 'Start Setup'
                    : step === 3
                      ? otpSent
                        ? 'Verify OTP'
                        : 'Send OTP'
                      : step === 6
                        ? 'Complete Sender Setup'
                        : step === 7
                          ? 'Continue to Sender Dashboard'
                          : 'Continue'
                }
                loading={saving}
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
  stepTag: { ...Typography.micro, color: Colors.primaryPurple, letterSpacing: 0.6 },
  title: { ...Typography.title, color: Colors.mainText },
  subtitle: { ...Typography.body, color: Colors.secondaryText },
  centerCard: { alignItems: 'center', gap: Spacing.md },
  heroImage: { width: 200, height: 140 },
  cardBody: { ...Typography.body, color: Colors.secondaryText, textAlign: 'center' },
  infoList: { width: '100%', gap: Spacing.sm, paddingTop: Spacing.xs },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  infoText: { ...Typography.bodyMedium, color: Colors.mainText, flex: 1 },
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.lg },
  avatarBtn: {
    width: 64,
    height: 64,
    borderRadius: Radius.pill,
    backgroundColor: Colors.lightLavender,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatar: { width: 64, height: 64 },
  photoCopy: { flex: 1 },
  photoTitle: { ...Typography.label, color: Colors.mainText },
  photoDesc: { ...Typography.caption, color: Colors.secondaryText },
  otpCard: { alignItems: 'center', gap: Spacing.md },
  otpImage: { width: 150, height: 105 },
  phoneDisplayRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  phoneDisplay: { ...Typography.heading, color: Colors.mainText },
  editLink: { ...Typography.label, color: Colors.primaryPurple },
  disabledLink: { color: Colors.mutedText },
  demoOtpHint: { ...Typography.caption, color: '#92400E', backgroundColor: Colors.orangeSoft, paddingHorizontal: Spacing.md, paddingVertical: 6, borderRadius: Radius.md },
  bold: { fontWeight: '800' },
  otpInputWrap: { width: '100%', gap: Spacing.md },
  resendRow: { alignItems: 'center' },
  prefCard: { gap: Spacing.sm },
  sectionLabel: { ...Typography.label, color: Colors.mainText, marginBottom: 4 },
  sectionGap: { marginTop: Spacing.md },
  reviewList: { gap: Spacing.md },
  reviewCard: { gap: 4 },
  reviewHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  reviewTitle: { ...Typography.subheading, color: Colors.mainText },
  reviewLine: { ...Typography.bodyMedium, color: Colors.mainText },
  reviewSub: { ...Typography.caption, color: Colors.secondaryText },
  confirmNote: { ...Typography.caption, color: Colors.secondaryText, textAlign: 'center' },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.errorSoft, padding: Spacing.md, borderRadius: Radius.md },
  errorText: { flex: 1, ...Typography.caption, color: Colors.error },
  footer: { marginTop: 'auto', paddingTop: Spacing.sm },
});
