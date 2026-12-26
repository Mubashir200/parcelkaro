import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AppButton,
  AppCard,
  AppHeader,
  DevModeBanner,
  EmptyState,
  OtpInput,
  RouteMapCard,
  StatusBadge,
  TrackingTimeline,
} from '@/components';
import { OnboardingAssets } from '@/constants/assets';
import { DEMO_OTP_CODE } from '@/constants/domain';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import { formatINR } from '@/services/pricingService';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

const DELIVERY_STEPS = [
  'Accepted',
  'Go to Pickup',
  'Pickup OTP',
  'Picked Up',
  'In Transit',
  'Arrived',
  'Delivery OTP',
  'Completed',
] as const;

export default function DeliveryFlowScreen() {
  const { parcelId } = useLocalSearchParams<{ parcelId?: string }>();
  const { store, getDeliveryForParcel, getTrackingForParcel, advanceDelivery } =
    useParcelkaroData();

  const parcel = store.parcels.find((p) => p.id === parcelId);
  const delivery = parcel ? getDeliveryForParcel(parcel.id) : undefined;
  const events = parcel ? getTrackingForParcel(parcel.id) : [];

  const [otp, setOtp] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  if (!parcel || !delivery) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <AppHeader title="Delivery Journey" onBack={() => router.back()} />
        <EmptyState
          iconName="alert-circle-outline"
          title="Delivery record missing"
          description="Accept a parcel first to begin the delivery journey."
          actionLabel="Go Back"
          onAction={() => router.back()}
        />
      </SafeAreaView>
    );
  }

  const currentStep = Math.min(8, Math.max(1, delivery.stepIndex));

  const runAdvance = async (params: {
    nextStatus: typeof delivery.status;
    stepIndex: number;
    pct: number;
    note: string;
    pickupOtpVerified?: boolean;
    deliveryOtpVerified?: boolean;
  }) => {
    setError(undefined);
    setBusy(true);
    try {
      const res = await advanceDelivery({
        parcelId: parcel.id,
        nextStatus: params.nextStatus,
        stepIndex: params.stepIndex,
        transitProgressPct: params.pct,
        note: params.note,
        pickupOtpVerified: params.pickupOtpVerified,
        deliveryOtpVerified: params.deliveryOtpVerified,
      });
      if (!res.ok) setError(res.error);
      setOtp('');
    } finally {
      setBusy(false);
    }
  };

  const handlePrimaryAction = () => {
    setError(undefined);
    if (currentStep === 1) {
      return void runAdvance({
        nextStatus: 'pickup_pending',
        stepIndex: 2,
        pct: 18,
        note: `Traveller navigating toward pickup in ${parcel.pickupAddress.city}.`,
      });
    }
    if (currentStep === 2) {
      return void runAdvance({
        nextStatus: 'pickup_pending',
        stepIndex: 3,
        pct: 25,
        note: 'Traveller arrived at pickup point. Ready for Demo Pickup OTP.',
      });
    }
    if (currentStep === 3) {
      if (otp.trim() !== DEMO_OTP_CODE) {
        setError(`Enter Demo Pickup OTP: ${DEMO_OTP_CODE}`);
        return;
      }
      return void runAdvance({
        nextStatus: 'picked_up',
        stepIndex: 4,
        pct: 38,
        note: 'Parcel picked up after simulated OTP verification.',
        pickupOtpVerified: true,
      });
    }
    if (currentStep === 4) {
      return void runAdvance({
        nextStatus: 'in_transit',
        stepIndex: 5,
        pct: 68,
        note: `Simulated movement in transit toward ${parcel.destinationAddress.city}.`,
      });
    }
    if (currentStep === 5) {
      return void runAdvance({
        nextStatus: 'arrived',
        stepIndex: 6,
        pct: 88,
        note: `Traveller arrived in ${parcel.destinationAddress.city}.`,
      });
    }
    if (currentStep === 6) {
      return void runAdvance({
        nextStatus: 'arrived',
        stepIndex: 7,
        pct: 94,
        note: 'Waiting for recipient Demo Delivery OTP.',
      });
    }
    if (currentStep === 7) {
      if (otp.trim() !== DEMO_OTP_CODE) {
        setError(`Enter Demo Delivery OTP: ${DEMO_OTP_CODE}`);
        return;
      }
      return void runAdvance({
        nextStatus: 'delivered',
        stepIndex: 8,
        pct: 100,
        note: 'Parcel delivered! Simulated OTP confirmed and Demo Earnings updated.',
        deliveryOtpVerified: true,
      });
    }
    router.replace('/traveller/earnings');
  };

  const actionLabel =
    currentStep === 1
      ? 'Start Navigation to Pickup'
      : currentStep === 2
        ? 'Mark Arrived at Pickup'
        : currentStep === 3
          ? 'Verify Pickup OTP'
          : currentStep === 4
            ? 'Start Transit (Demo)'
            : currentStep === 5
              ? 'Mark Arrived at Destination'
              : currentStep === 6
                ? 'Proceed to Delivery OTP'
                : currentStep === 7
                  ? 'Confirm Delivery OTP'
                  : 'View Demo Earnings';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <AppHeader
        title={`Step ${currentStep}/8 · ${DELIVERY_STEPS[currentStep - 1]}`}
        subtitle={parcel.reference}
        onBack={() => router.back()}
      />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.bannerWrap}>
          <DevModeBanner modeLabel="DEMO DELIVERY · Synced with Sender Tracking" tone="demo" />
        </View>

        <RouteMapCard
          originCity={parcel.pickupAddress.city}
          destinationCity={parcel.destinationAddress.city}
          originCoords={parcel.pickupAddress.coordinates}
          destinationCoords={parcel.destinationAddress.coordinates}
          transitProgressPct={delivery.transitProgressPct}
          isDemo
        />

        {currentStep === 8 ? (
          <AppCard style={styles.completeCard}>
            <Image source={OnboardingAssets.successBadge} style={styles.successImg} resizeMode="contain" />
            <StatusBadge label="DELIVERED (DEMO)" tone="success" iconName="checkmark-circle" />
            <Text style={styles.completeTitle}>Delivery Completed!</Text>
            <Text style={styles.completeEarn}>
              Demo Earnings Added: {formatINR(delivery.earningsAmount)}
            </Text>
            <Text style={styles.mutedCenter}>
              Not real withdrawable money. Sender tracking timeline has also updated to Delivered.
            </Text>
          </AppCard>
        ) : (
          <AppCard style={styles.gapSm}>
            <Text style={styles.stepTitle}>
              {DELIVERY_STEPS[currentStep - 1]}
            </Text>
            <Text style={styles.muted}>
              {currentStep <= 3
                ? `Pickup: ${parcel.pickupAddress.locality}, ${parcel.pickupAddress.city}`
                : `Recipient: ${parcel.recipient.name} · ${parcel.destinationAddress.city}`}
            </Text>

            {currentStep === 3 || currentStep === 7 ? (
              <View style={styles.otpSection}>
                <Text style={styles.otpBadge}>
                  Demo {currentStep === 3 ? 'Pickup' : 'Delivery'} OTP: {DEMO_OTP_CODE}
                </Text>
                <OtpInput value={otp} onChange={setOtp} error={error} />
              </View>
            ) : null}
          </AppCard>
        )}

        <AppButton
          label={actionLabel}
          loading={busy}
          onPress={handlePrimaryAction}
          rightIcon={<Ionicons name="arrow-forward" size={18} color={Colors.white} />}
        />

        <AppCard>
          <Text style={styles.sectionTitle}>Shared Tracking Timeline</Text>
          <TrackingTimeline events={events} />
        </AppCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, gap: Spacing.lg, paddingBottom: Spacing.xxxl },
  bannerWrap: { alignItems: 'center' },
  gapSm: { gap: Spacing.sm },
  stepTitle: { ...Typography.heading, color: Colors.mainText },
  muted: { ...Typography.caption, color: Colors.secondaryText },
  mutedCenter: { ...Typography.caption, color: Colors.secondaryText, textAlign: 'center' },
  otpSection: { gap: Spacing.md, paddingTop: Spacing.sm },
  otpBadge: {
    ...Typography.label,
    color: '#92400E',
    backgroundColor: Colors.orangeSoft,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: Radius.md,
    alignSelf: 'center',
  },
  completeCard: { alignItems: 'center', gap: Spacing.sm },
  successImg: { width: 130, height: 95 },
  completeTitle: { ...Typography.title, color: Colors.mainText },
  completeEarn: { ...Typography.heading, color: Colors.success },
  sectionTitle: { ...Typography.subheading, color: Colors.mainText, marginBottom: Spacing.sm },
});
