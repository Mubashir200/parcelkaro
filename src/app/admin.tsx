import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AppCard,
  AppHeader,
  DevModeBanner,
  ErrorState,
  StatusBadge,
} from '@/components';
import { useApp } from '@/contexts/AppContext';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import { formatINR } from '@/services/pricingService';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

export default function AdminFoundationScreen() {
  const { appMode } = useApp();
  const { store, adminStats } = useParcelkaroData();

  if (appMode === 'live') {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <AppHeader title="Admin Console" onBack={() => router.back()} />
        <ErrorState
          title="Restricted Area"
          message="Admin functionality is restricted to authorized server-verified admin roles and is not exposed to Sender or Traveller accounts in Live Mode."
          retryLabel="Go Back"
          onRetry={() => router.back()}
        />
      </SafeAreaView>
    );
  }

  const statTiles = [
    { label: 'Users (Demo)', value: adminStats.totalUsers },
    { label: 'Senders', value: adminStats.totalSenders },
    { label: 'Travellers', value: adminStats.totalTravellers },
    { label: 'Pending KYC', value: adminStats.pendingKycCount },
    { label: 'Parcels', value: adminStats.totalParcels },
    { label: 'Active Deliveries', value: adminStats.activeDeliveries },
    { label: 'Completed', value: adminStats.completedDeliveries },
    { label: 'Trips', value: adminStats.totalTrips },
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <AppHeader
        title="Admin Foundation"
        subtitle="Demo preview only"
        onBack={() => router.back()}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <DevModeBanner modeLabel="DEMO ADMIN PREVIEW · Locked in Live Mode" tone="demo" />

        <View style={styles.grid}>
          {statTiles.map((tile) => (
            <View key={tile.label} style={styles.tile}>
              <Text style={styles.tileValue}>{tile.value}</Text>
              <Text style={styles.tileLabel}>{tile.label}</Text>
            </View>
          ))}
        </View>

        <AppCard style={styles.gapSm}>
          <Text style={styles.heading}>Demo Revenue Overview</Text>
          <Text style={styles.revenue}>{formatINR(adminStats.demoRevenueTotal)}</Text>
          <Text style={styles.muted}>Simulated payment totals only — no real money.</Text>
        </AppCard>

        <AppCard style={styles.gapSm}>
          <Text style={styles.heading}>Traveller KYC Queue (Demo)</Text>
          {Object.values(store.travellerProfiles).length === 0 ? (
            <Text style={styles.muted}>No local traveller KYC records yet.</Text>
          ) : (
            Object.values(store.travellerProfiles).map((t) => (
              <View key={t.userId} style={styles.row}>
                <View style={styles.flex}>
                  <Text style={styles.rowTitle}>{t.fullName}</Text>
                  <Text style={styles.muted}>{t.travelMode.toUpperCase()} · {t.kyc.selectedDocType ?? 'No doc'}</Text>
                </View>
                <StatusBadge
                  label={t.kyc.status}
                  tone={t.kyc.status === 'completed_demo' ? 'orange' : 'neutral'}
                />
              </View>
            ))
          )}
        </AppCard>

        <AppCard style={styles.gapSm}>
          <Text style={styles.heading}>Parcel Management Snapshot</Text>
          {store.parcels.slice(0, 5).map((p) => (
            <View key={p.id} style={styles.row}>
              <View style={styles.flex}>
                <Text style={styles.rowTitle}>{p.reference}</Text>
                <Text style={styles.muted}>{p.pickupAddress.city} → {p.destinationAddress.city}</Text>
              </View>
              <StatusBadge label={p.status} tone="purple" />
            </View>
          ))}
        </AppCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, gap: Spacing.lg, paddingBottom: Spacing.xxl },
  flex: { flex: 1 },
  gapSm: { gap: Spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  tile: {
    width: '48.5%',
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  tileValue: { ...Typography.display, color: Colors.primaryPurple },
  tileLabel: { ...Typography.caption, color: Colors.secondaryText },
  heading: { ...Typography.subheading, color: Colors.mainText },
  revenue: { ...Typography.display, color: Colors.deepPurple },
  muted: { ...Typography.caption, color: Colors.secondaryText },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: Spacing.xs, gap: Spacing.sm },
  rowTitle: { ...Typography.label, color: Colors.mainText },
});
