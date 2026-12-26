import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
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
  AppButton,
  AppCard,
  AppInput,
  DateOfBirthPicker,
  DevModeBanner,
  ProgressHeader,
  StatusBadge,
  UploadCard,
} from '@/components';
import { OnboardingAssets } from '@/constants/assets';
import { KYC_DOC_OPTIONS } from '@/constants/domain';
import { ROUTES } from '@/constants/routes';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import { captureImageFromCamera, pickImageFromGallery } from '@/services/mediaService';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';
import type { KycDocType } from '@/types/models';

const TOTAL_STEPS = 8;

const STEP_META = [
  { title: 'Verify Your Traveller Profile', desc: 'Walk through the simulated identity verification process.' },
  { title: 'Select Demo Document', desc: 'Choose a fictional sample document category.' },
  { title: 'Sample Document Details', desc: 'Use fictional sample details only — never real ID numbers.' },
  { title: 'Document Upload Simulation', desc: 'Preview front/back sample cards. Nothing is uploaded externally.' },
  { title: 'Selfie Verification Simulation', desc: 'Take a local preview selfie or use a demo placeholder.' },
  { title: 'Review Demo KYC Details', desc: 'Confirm your simulated submission before sending.' },
  { title: 'Submit Demo Verification', desc: 'Simulates review processing locally on this device.' },
  { title: 'Demo Verification Result', desc: 'Clear simulation notice and status summary.' },
] as const;

export default function TravellerKycWizard() {
  const { travellerProfile, updateTravellerKyc } = useParcelkaroData();
  const kyc = travellerProfile.kyc;

  const [step, setStep] = useState(
    Math.min(TOTAL_STEPS, Math.max(1, kyc.currentStep || 1)),
  );
  const [docType, setDocType] = useState<KycDocType>(kyc.selectedDocType ?? 'driving_licence');
  const [holderName, setHolderName] = useState(
    kyc.sampleHolderName || travellerProfile.fullName || 'Sample Traveller (Demo)',
  );
  const [sampleRef, setSampleRef] = useState(
    kyc.sampleMaskedRef ||
      KYC_DOC_OPTIONS.find((d) => d.type === (kyc.selectedDocType ?? 'driving_licence'))?.sampleRef ||
      'DL-DEMO-2026-0094',
  );
  const [sampleDob, setSampleDob] = useState(kyc.sampleDob || '1998-06-15');
  const [frontUri, setFrontUri] = useState<string | null>(kyc.frontImageUri ?? null);
  const [backUri, setBackUri] = useState<string | null>(kyc.backImageUri ?? null);
  const [frontSample, setFrontSample] = useState(kyc.frontUsesSample);
  const [backSample, setBackSample] = useState(kyc.backUsesSample);
  const [selfieUri, setSelfieUri] = useState<string | null>(kyc.selfieImageUri ?? null);
  const [selfiePlaceholder, setSelfiePlaceholder] = useState(kyc.selfieUsesPlaceholder);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [pickWarning, setPickWarning] = useState<string | undefined>();

  const selectedDoc = KYC_DOC_OPTIONS.find((d) => d.type === docType) ?? {
    type: 'driving_licence' as const,
    label: 'Driving Licence',
    subtitle: 'Demo interface only — fictional sample ref',
    sampleRef: 'DL-DEMO-2026-0094',
    needsBack: true,
  };

  const goStep = async (next: number) => {
    const clamped = Math.max(1, Math.min(TOTAL_STEPS, next));
    setError(undefined);
    setStep(clamped);
    await updateTravellerKyc({
      currentStep: clamped,
      status: kyc.status === 'not_started' ? 'in_progress' : kyc.status,
    });
  };

  const handlePickDoc = async (side: 'front' | 'back') => {
    setPickWarning(undefined);
    const res = await pickImageFromGallery();
    if (res.ok && res.uri) {
      setPickWarning(
        'Simulation notice: this image stays locally on your device and is NOT submitted to any server or KYC provider.',
      );
      if (side === 'front') {
        setFrontUri(res.uri);
        setFrontSample(false);
      } else {
        setBackUri(res.uri);
        setBackSample(false);
      }
    } else if (res.error && !res.cancelled) {
      setError(res.error);
    }
  };

  const handleTakeSelfie = async () => {
    setError(undefined);
    const res = await captureImageFromCamera();
    if (res.ok && res.uri) {
      setSelfieUri(res.uri);
      setSelfiePlaceholder(false);
    } else if (!res.cancelled) {
      setError(
        `${res.error ?? 'Camera unavailable.'} You can use the Demo Selfie Placeholder below instead.`,
      );
    }
  };

  const handleSubmitDemo = async () => {
    setProcessing(true);
    await updateTravellerKyc({
      status: 'submitted_demo',
      submittedAt: new Date().toISOString(),
    });
    await new Promise((resolve) => setTimeout(resolve, 900));
    await updateTravellerKyc({
      status: 'pending_demo',
    });
    await new Promise((resolve) => setTimeout(resolve, 900));
    await updateTravellerKyc({
      status: 'completed_demo',
      completedAt: new Date().toISOString(),
      currentStep: TOTAL_STEPS,
    });
    setProcessing(false);
    setStep(8);
  };

  const handleNext = async () => {
    setError(undefined);
    if (step === 1) return goStep(2);
    if (step === 2) {
      const chosen = KYC_DOC_OPTIONS.find((d) => d.type === docType);
      setSampleRef(chosen?.sampleRef ?? 'DEMO-REF-0001');
      await updateTravellerKyc({ selectedDocType: docType, sampleMaskedRef: chosen?.sampleRef ?? '' });
      return goStep(3);
    }
    if (step === 3) {
      if (!holderName.trim()) return setError('Enter a sample holder name.');
      await updateTravellerKyc({
        sampleHolderName: holderName.trim(),
        sampleMaskedRef: sampleRef.trim() || selectedDoc.sampleRef,
        sampleDob: sampleDob.trim(),
      });
      return goStep(4);
    }
    if (step === 4) {
      if (!frontUri && !frontSample) {
        return setError('Choose "Use Demo Sample" or upload a front preview image.');
      }
      if (selectedDoc.needsBack && !backUri && !backSample) {
        return setError('Choose "Use Demo Sample" or upload a back preview image.');
      }
      await updateTravellerKyc({
        frontImageUri: frontUri,
        backImageUri: backUri,
        frontUsesSample: frontSample,
        backUsesSample: backSample,
      });
      return goStep(5);
    }
    if (step === 5) {
      if (!selfieUri && !selfiePlaceholder) {
        return setError('Take a selfie preview or tap "Use Demo Selfie Placeholder".');
      }
      await updateTravellerKyc({
        selfieImageUri: selfieUri,
        selfieUsesPlaceholder: selfiePlaceholder,
      });
      return goStep(6);
    }
    if (step === 6) return goStep(7);
    if (step === 7) return handleSubmitDemo();
    router.replace(ROUTES.travellerHome);
  };

  const meta = STEP_META[step - 1] ?? STEP_META[0];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ProgressHeader
        currentStep={step}
        totalSteps={TOTAL_STEPS}
        showBack={step > 1 && step < 8 && !processing}
        onBack={() => void goStep(step - 1)}
        rightLabel={step === 1 ? 'Skip to Demo' : undefined}
        onRightPress={step === 1 ? () => router.replace(ROUTES.travellerHome) : undefined}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.bannerWrap}>
            <DevModeBanner modeLabel="DEMO KYC — SIMULATED VERIFICATION" tone="demo" />
          </View>

          <View style={styles.headerBlock}>
            <Text style={styles.stepTag}>KYC STEP {step} OF {TOTAL_STEPS}</Text>
            <Text style={styles.title}>{meta.title}</Text>
            <Text style={styles.subtitle}>{meta.desc}</Text>
          </View>

          {step === 1 ? (
            <AppCard style={styles.centerCard}>
              <Image source={OnboardingAssets.verifiedShield} style={styles.heroImage} resizeMode="contain" />
              <Text style={styles.disclaimerBox}>
                This is a simulated demonstration only. No government identity check, Aadhaar lookup, or external KYC submission occurs.
              </Text>
              <View style={styles.stepsList}>
                {['Choose a demo document type', 'Fill fictional masked details', 'Preview front/back & selfie locally', 'See simulated verification result'].map((item) => (
                  <View key={item} style={styles.row}>
                    <Ionicons name="shield-checkmark-outline" size={18} color={Colors.primaryPurple} />
                    <Text style={styles.itemText}>{item}</Text>
                  </View>
                ))}
              </View>
            </AppCard>
          ) : null}

          {step === 2 ? (
            <View style={styles.gapMd}>
              {KYC_DOC_OPTIONS.map((option) => {
                const active = docType === option.type;
                return (
                  <Pressable
                    key={option.type}
                    onPress={() => setDocType(option.type)}
                    style={[styles.docCard, active && styles.docCardActive]}
                  >
                    <View style={styles.docCopy}>
                      <Text style={styles.docTitle}>{option.label}</Text>
                      <Text style={styles.docSub}>{option.subtitle}</Text>
                    </View>
                    <View style={[styles.radio, active && styles.radioActive]}>
                      {active ? <Ionicons name="checkmark" size={14} color={Colors.white} /> : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ) : null}

          {step === 3 ? (
            <AppCard>
              <Text style={styles.disclaimerBox}>
                Do NOT enter real Aadhaar, PAN, passport, or licence numbers. Use fictional sample values below.
              </Text>
              <View style={styles.spacer} />
              <AppInput label="Sample Holder Name" value={holderName} onChangeText={setHolderName} leftIconName="person-outline" />
              <AppInput label="Sample Masked Reference" value={sampleRef} onChangeText={setSampleRef} leftIconName="document-text-outline" helperText={`Example: ${selectedDoc.sampleRef}`} />
              <DateOfBirthPicker
                label="Sample Date of Birth"
                value={sampleDob}
                onChange={setSampleDob}
                placeholder="Select fictional sample DOB"
                optional={false}
              />
            </AppCard>
          ) : null}

          {step === 4 ? (
            <View style={styles.gapMd}>
              {pickWarning ? <Text style={styles.disclaimerBox}>{pickWarning}</Text> : null}
              <UploadCard
                title={`${selectedDoc.label} — Front Side (Demo)`}
                subtitle="Ensure fictional sample preview is readable."
                imageUri={frontUri}
                sampleSource={OnboardingAssets.verifiedShield}
                usesSample={frontSample}
                onUpload={() => void handlePickDoc('front')}
                onUseSample={() => {
                  setFrontUri(null);
                  setFrontSample(true);
                }}
                onRemove={() => {
                  setFrontUri(null);
                  setFrontSample(false);
                }}
              />
              {selectedDoc.needsBack ? (
                <UploadCard
                  title={`${selectedDoc.label} — Back Side (Demo)`}
                  subtitle="Optional sample back preview."
                  imageUri={backUri}
                  sampleSource={OnboardingAssets.howItWorks}
                  usesSample={backSample}
                  onUpload={() => void handlePickDoc('back')}
                  onUseSample={() => {
                    setBackUri(null);
                    setBackSample(true);
                  }}
                  onRemove={() => {
                    setBackUri(null);
                    setBackSample(false);
                  }}
                />
              ) : null}
            </View>
          ) : null}

          {step === 5 ? (
            <AppCard style={styles.centerCard}>
              {selfieUri || selfiePlaceholder ? (
                <Image
                  source={selfieUri ? { uri: selfieUri } : OnboardingAssets.traveller}
                  style={styles.selfiePreview}
                  resizeMode="cover"
                />
              ) : (
                <Image source={OnboardingAssets.traveller} style={styles.heroImage} resizeMode="contain" />
              )}
              <Text style={styles.disclaimerBox}>
                No facial recognition or biometric matching is performed. Local preview only.
              </Text>
              <View style={styles.fullWidthGap}>
                <AppButton
                  label={selfieUri ? 'Retake Selfie Photo' : 'Take Selfie Preview'}
                  onPress={() => void handleTakeSelfie()}
                  leftIcon={<Ionicons name="camera-outline" size={18} color={Colors.white} />}
                />
                <AppButton
                  label="Use Demo Selfie Placeholder"
                  variant="secondary"
                  size="md"
                  onPress={() => {
                    setSelfieUri(null);
                    setSelfiePlaceholder(true);
                  }}
                />
              </View>
            </AppCard>
          ) : null}

          {step === 6 ? (
            <AppCard style={styles.gapSm}>
              <View style={styles.reviewHead}>
                <Text style={styles.docTitle}>Document Category</Text>
                <Pressable onPress={() => void goStep(2)}><Text style={styles.link}>Edit</Text></Pressable>
              </View>
              <Text style={styles.docSub}>{selectedDoc.label} (Demo Only)</Text>
              <View style={styles.divider} />
              <View style={styles.reviewHead}>
                <Text style={styles.docTitle}>Sample Details</Text>
                <Pressable onPress={() => void goStep(3)}><Text style={styles.link}>Edit</Text></Pressable>
              </View>
              <Text style={styles.docSub}>{holderName} · {sampleRef} · DOB {sampleDob}</Text>
              <View style={styles.divider} />
              <View style={styles.reviewHead}>
                <Text style={styles.docTitle}>Previews</Text>
                <Pressable onPress={() => void goStep(4)}><Text style={styles.link}>Edit</Text></Pressable>
              </View>
              <Text style={styles.docSub}>
                Front: {frontUri ? 'Local image' : frontSample ? 'Demo sample' : 'Missing'} ·
                Selfie: {selfieUri ? 'Local photo' : selfiePlaceholder ? 'Demo placeholder' : 'Missing'}
              </Text>
              <Text style={styles.disclaimerBox}>
                Submitting runs a local simulation only — no government authority receives this data.
              </Text>
            </AppCard>
          ) : null}

          {step === 7 ? (
            <AppCard style={styles.centerCard}>
              {processing ? (
                <>
                  <ActivityIndicator size="large" color={Colors.primaryPurple} />
                  <Text style={styles.docTitle}>Simulating Verification...</Text>
                  <Text style={styles.docSub}>Status: {kyc.status.replace('_', ' ')}</Text>
                </>
              ) : (
                <>
                  <Image source={OnboardingAssets.verifiedShield} style={styles.heroImage} resizeMode="contain" />
                  <Text style={styles.cardBody}>
                    Tap Submit Demo Verification to simulate the pending → completed demo state. No external API is called.
                  </Text>
                </>
              )}
            </AppCard>
          ) : null}

          {step === 8 ? (
            <AppCard style={styles.centerCard}>
              <Image source={OnboardingAssets.successBadge} style={styles.heroImage} resizeMode="contain" />
              <StatusBadge label="DEMO VERIFICATION COMPLETED" tone="orange" iconName="flask-outline" />
              <Text style={styles.resultNotice}>
                This is a simulated demonstration. Your identity has not been verified by any government authority or external KYC provider.
              </Text>
              <Text style={styles.docSub}>
                Status stored locally as <Text style={styles.bold}>completed_demo</Text>. Live assignments remain locked until real server-side KYC approval exists.
              </Text>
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
                step === 1
                  ? 'Start Verification'
                  : step === 7
                    ? 'Submit Demo Verification'
                    : step === 8
                      ? 'Continue to Traveller Dashboard (Demo)'
                      : 'Continue'
              }
              loading={processing}
              onPress={() => void handleNext()}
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
  subtitle: { ...Typography.body, color: Colors.secondaryText },
  centerCard: { alignItems: 'center', gap: Spacing.md },
  heroImage: { width: 185, height: 128 },
  selfiePreview: { width: 180, height: 180, borderRadius: Radius.xl },
  disclaimerBox: {
    ...Typography.caption,
    color: '#92400E',
    backgroundColor: Colors.orangeSoft,
    borderWidth: 1,
    borderColor: '#FFD69E',
    padding: Spacing.md,
    borderRadius: Radius.md,
    width: '100%',
  },
  resultNotice: {
    ...Typography.bodyMedium,
    color: Colors.mainText,
    textAlign: 'center',
    backgroundColor: Colors.orangeSoft,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  stepsList: { width: '100%', gap: Spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  itemText: { ...Typography.bodyMedium, color: Colors.mainText, flex: 1 },
  gapMd: { gap: Spacing.md },
  gapSm: { gap: Spacing.sm },
  spacer: { height: Spacing.md },
  docCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  docCardActive: { borderColor: Colors.primaryPurple, backgroundColor: '#FAF8FF' },
  docCopy: { flex: 1, gap: 2 },
  docTitle: { ...Typography.subheading, color: Colors.mainText },
  docSub: { ...Typography.caption, color: Colors.secondaryText },
  radio: { width: 24, height: 24, borderRadius: Radius.pill, borderWidth: 2, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
  radioActive: { backgroundColor: Colors.primaryPurple, borderColor: Colors.primaryPurple },
  fullWidthGap: { width: '100%', gap: Spacing.sm },
  reviewHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  link: { ...Typography.label, color: Colors.primaryPurple },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: 4 },
  bold: { fontWeight: '700' },
  cardBody: { ...Typography.body, color: Colors.secondaryText, textAlign: 'center' },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.errorSoft, padding: Spacing.md, borderRadius: Radius.md },
  errorText: { flex: 1, ...Typography.caption, color: Colors.error },
  footer: { marginTop: 'auto', paddingTop: Spacing.sm },
});
