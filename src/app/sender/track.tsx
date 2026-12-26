import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AppButton,
  AppCard,
  ChipSelector,
  ConfirmationModal,
  EmptyState,
  RouteMapCard,
  StatusBadge,
  TrackingTimeline,
} from '@/components';
import { PARCEL_STATUS_META } from '@/constants/domain';
import { useApp } from '@/contexts/AppContext';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import { Colors, Spacing, Typography } from '@/theme/tokens';

export default function SenderTrackScreen() {
  const { parcelId } = useLocalSearchParams<{ parcelId?: string }>();
  const { appMode } = useApp();
  const { store, getTrackingForParcel, getDeliveryForParcel, cancelParcel } = useParcelkaroData();
  const isDemo = appMode !== 'live';
  const parcels = isDemo ? store.parcels : [];

  const [selectedId, setSelectedId] = useState<string>(
    (typeof parcelId === 'string' && parcelId) || parcels[0]?.id || '',
  );
  const [confirmCancel, setConfirmCancel] = useState(false);

  const activeParcel = parcels.find((p) => p.id === selectedId) ?? parcels[0];
  const delivery = activeParcel ? getDeliveryForParcel(activeParcel.id) : undefined;
  const events = activeParcel ? getTrackingForParcel(activeParcel.id) : [];

  if (!activeParcel) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.emptyWrap}>
          <Text style={styles.title}>Parcel Tracking</Text>
          <AppCard>
            <EmptyState
              iconName="navigate-outline"
              title="No parcel to track"
              description="Book a parcel first to follow its simulated or live route timeline."
              actionLabel="Book a Parcel"
              onAction={() => router.push('/sender/book')}
            />
          </AppCard>
        </View>
      </SafeAreaView>
    );
  }

  const meta = PARCEL_STATUS_META[activeParcel.status];
  const canCancel = activeParcel.status === 'pending' || activeParcel.status === 'matched';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Parcel Tracking</Text>

        {parcels.length > 1 ? (
          <ChipSelector
            options={parcels.map((p) => ({ value: p.id, label: p.reference }))}
            selected={[activeParcel.id]}
            onToggle={setSelectedId}
          />
        ) : null}

        <AppCard style={styles.gapSm}>
          <View style={styles.headRow}>
            <Text style={styles.ref}>{activeParcel.reference}</Text>
            <StatusBadge label={meta.label} tone={meta.tone} />
          </View>
          <Text style={styles.route}>
            {activeParcel.pickupAddress.city} → {activeParcel.destinationAddress.city}
          </Text>
          <Text style={styles.muted}>
            Recipient: {activeParcel.recipient.name} · {activeParcel.weightKg} kg
          </Text>
          {activeParcel.travellerName ? (
            <Text style={styles.muted}>
              Matched Traveller: <Text style={styles.bold}>{activeParcel.travellerName}</Text>
            </Text>
          ) : (
            <Text style={styles.muted}>Waiting for a traveller to accept this request.</Text>
          )}
          {isDemo ? (
            <Text style={styles.otpHint}>
              Demo Handover OTP: {activeParcel.deliveryOtpDemo} (local simulation)
            </Text>
          ) : null}
        </AppCard>

        <RouteMapCard
          originCity={activeParcel.pickupAddress.city}
          destinationCity={activeParcel.destinationAddress.city}
          originCoords={activeParcel.pickupAddress.coordinates}
          destinationCoords={activeParcel.destinationAddress.coordinates}
          transitProgressPct={
            activeParcel.status === 'delivered'
              ? 100
              : delivery?.transitProgressPct ?? (activeParcel.status === 'pending' ? 0 : 12)
          }
          isDemo={isDemo}
        />

        <AppCard>
          <Text style={styles.sectionTitle}>Tracking Timeline</Text>
          <TrackingTimeline events={events} />
        </AppCard>

        <View style={styles.actions}>
          <AppButton
            label="Payment & Receipt"
            variant="secondary"
            size="md"
            onPress={() =>
              router.push({ pathname: '/payments', params: { parcelId: activeParcel.id } })
            }
          />
          {canCancel ? (
            <AppButton
              label="Cancel Demo Booking"
              variant="outline"
              size="md"
              onPress={() => setConfirmCancel(true)}
            />
          ) : null}
        </View>
      </ScrollView>

      <ConfirmationModal
        visible={confirmCancel}
        title="Cancel Parcel Booking?"
        description={`Cancel ${activeParcel.reference}? This updates the shared Demo timeline immediately.`}
        confirmLabel="Yes, Cancel"
        danger
        onConfirm={() => {
          void cancelParcel(activeParcel.id);
          setConfirmCancel(false);
        }}
        onCancel={() => setConfirmCancel(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, gap: Spacing.lg, paddingBottom: Spacing.xxxl },
  emptyWrap: { padding: Spacing.xl, gap: Spacing.lg },
  title: { ...Typography.display, color: Colors.mainText },
  gapSm: { gap: 6 },
  headRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ref: { ...Typography.label, color: Colors.deepPurple },
  route: { ...Typography.heading, color: Colors.mainText },
  muted: { ...Typography.caption, color: Colors.secondaryText },
  bold: { fontWeight: '700', color: Colors.mainText },
  otpHint: { ...Typography.caption, color: '#92400E', backgroundColor: Colors.orangeSoft, padding: Spacing.sm, borderRadius: 8, marginTop: 4 },
  sectionTitle: { ...Typography.subheading, color: Colors.mainText, marginBottom: Spacing.sm },
  actions: { gap: Spacing.sm },
});
