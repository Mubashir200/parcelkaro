import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AppButton,
  AppCard,
  AppHeader,
  ConfirmationModal,
  EmptyState,
  PriceSummaryCard,
  RouteMapCard,
  StatusBadge,
} from '@/components';
import { useApp } from '@/contexts/AppContext';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import { Colors, Spacing, Typography } from '@/theme/tokens';

export default function TravellerParcelDetailsScreen() {
  const { parcelId } = useLocalSearchParams<{ parcelId?: string }>();
  const { store, backendStatus, acceptParcelDelivery, declineParcel } = useParcelkaroData();
  const { travellerStatus } = useApp();
  const canAcceptLive = backendStatus === 'live_connected' && travellerStatus === 'approved';

  const parcel = store.parcels.find((p) => p.id === parcelId);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | undefined>();

  if (!parcel) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <AppHeader title="Parcel Details" onBack={() => router.back()} />
        <EmptyState
          iconName="alert-circle-outline"
          title="Parcel not found"
          description="It may have been cancelled or removed."
          actionLabel="Back"
          onAction={() => router.back()}
        />
      </SafeAreaView>
    );
  }

  const handleAccept = async () => {
    setError(undefined);
    setBusy(true);
    try {
      const res = await acceptParcelDelivery(parcel.id);
      setConfirmOpen(false);
      if (!res.ok) {
        setError(res.error ?? 'Could not accept this parcel.');
        return;
      }
      router.replace({
        pathname: '/traveller/delivery-flow',
        params: { parcelId: parcel.id },
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDecline = async () => {
    await declineParcel(parcel.id);
    router.back();
  };

  const alreadyTaken = parcel.status !== 'pending';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <AppHeader
        title={parcel.reference}
        subtitle="Parcel Request"
        onBack={() => router.back()}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <AppCard style={styles.gapXs}>
          <View style={styles.headRow}>
            <Text style={styles.route}>
              {parcel.pickupAddress.city} → {parcel.destinationAddress.city}
            </Text>
            <StatusBadge label={alreadyTaken ? 'CLOSED' : 'OPEN'} tone="purple" />
          </View>
          <Text style={styles.muted}>Sender: {parcel.senderName}</Text>
          <Text style={styles.muted}>
            Category: {parcel.category} · Weight: {parcel.weightKg} kg
            {parcel.fragile ? ' · Fragile' : ''}
          </Text>
          <Text style={styles.desc}>{parcel.description}</Text>
          <Text style={styles.muted}>Timing: {parcel.preferredTiming}</Text>
          {parcel.pickupInstructions ? (
            <Text style={styles.muted}>Pickup note: {parcel.pickupInstructions}</Text>
          ) : null}
          {parcel.deliveryInstructions ? (
            <Text style={styles.muted}>Delivery note: {parcel.deliveryInstructions}</Text>
          ) : null}
        </AppCard>

        <RouteMapCard
          originCity={parcel.pickupAddress.city}
          destinationCity={parcel.destinationAddress.city}
          originCoords={parcel.pickupAddress.coordinates}
          destinationCoords={parcel.destinationAddress.coordinates}
          isDemo={false}
        />

        <PriceSummaryCard price={parcel.price} showTravellerPayout />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <View style={styles.actions}>
          <AppButton
            label={
              alreadyTaken
                ? 'Already Matched / Closed'
                : canAcceptLive
                  ? 'Accept Delivery'
                  : 'Verification & Backend Required'
            }
            disabled={alreadyTaken || !canAcceptLive}
            onPress={() => setConfirmOpen(true)}
          />
          {!alreadyTaken ? (
            <AppButton
              label="Decline Request"
              variant="outline"
              size="md"
              onPress={() => void handleDecline()}
            />
          ) : null}
        </View>
      </ScrollView>

      <ConfirmationModal
        visible={confirmOpen}
        title="Accept Delivery?"
        description={`Confirm accepting ${parcel.reference}.`}
        confirmLabel="Yes, Accept Delivery"
        loading={busy}
        onConfirm={() => void handleAccept()}
        onCancel={() => setConfirmOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, gap: Spacing.lg, paddingBottom: Spacing.xxl },
  gapXs: { gap: 6 },
  headRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.sm },
  route: { ...Typography.heading, color: Colors.mainText, flex: 1 },
  desc: { ...Typography.body, color: Colors.mainText, marginTop: 4 },
  muted: { ...Typography.caption, color: Colors.secondaryText },
  error: { ...Typography.caption, color: Colors.error, textAlign: 'center' },
  actions: { gap: Spacing.sm },
});
