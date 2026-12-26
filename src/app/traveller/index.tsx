import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AppCard,
  DevModeBanner,
  EmptyState,
  ParcelCard,
  StatusBadge,
  ToggleRow,
} from '@/components';
import { useApp } from '@/contexts/AppContext';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import { formatINR } from '@/services/pricingService';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

export default function TravellerHomeScreen() {
  const { appMode, displayName } = useApp();
  const {
    store,
    travellerProfile,
    unreadNotificationsCount,
    toggleTravellerAvailability,
  } = useParcelkaroData();
  const isDemo = appMode !== 'live';
  const [availNotice, setAvailNotice] = useState<string | undefined>();

  const availableParcels = isDemo
    ? store.parcels.filter(
        (p) => p.status === 'pending' && !store.declinedParcelIds.includes(p.id),
      )
    : [];

  const completedDeliveries = isDemo
    ? store.deliveries.filter((d) => d.status === 'delivered')
    : [];
  const totalDemoEarnings = completedDeliveries.reduce((sum, d) => sum + d.earningsAmount, 0);
  const firstName = (travellerProfile.fullName || displayName || 'Traveller').split(' ')[0];

  const kycBadgeLabel =
    travellerProfile.kyc.status === 'completed_demo'
      ? 'KYC: completed_demo'
      : travellerProfile.kyc.status === 'not_started'
        ? 'KYC: Not Started'
        : `KYC: ${travellerProfile.kyc.status.replace('_', ' ')}`;

  const handleToggleAvail = async () => {
    setAvailNotice(undefined);
    const res = await toggleTravellerAvailability();
    if (!res.ok) setAvailNotice(res.error);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <Text style={styles.greeting}>Hello, {firstName}</Text>
            <StatusBadge
              label={kycBadgeLabel}
              tone={travellerProfile.kyc.status === 'completed_demo' ? 'orange' : 'warning'}
              iconName="shield-outline"
            />
          </View>
          <Pressable onPress={() => router.push('/notifications')} style={styles.bellBtn}>
            <Ionicons name="notifications-outline" size={22} color={Colors.mainText} />
            {unreadNotificationsCount > 0 ? (
              <View style={styles.badgeDot}>
                <Text style={styles.badgeDotText}>
                  {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                </Text>
              </View>
            ) : null}
          </Pressable>
        </View>

        {isDemo ? <DevModeBanner modeLabel="DEMO TRAVELLER · Simulated Earnings & KYC" tone="demo" /> : null}

        <AppCard style={styles.availCard}>
          <ToggleRow
            title={travellerProfile.available && isDemo ? 'Available for Demo Parcels' : 'Unavailable'}
            subtitle={
              isDemo
                ? 'Local Demo Mode toggle — updates your visibility simulation.'
                : 'Live availability locked until real server-side KYC approval.'
            }
            value={isDemo ? travellerProfile.available : false}
            onValueChange={() => void handleToggleAvail()}
          />
          {availNotice ? <Text style={styles.notice}>{availNotice}</Text> : null}
        </AppCard>

        <View style={styles.earnBanner}>
          <Text style={styles.earnTitle}>Demo Earnings Summary (Not Real Money)</Text>
          <View style={styles.earnRow}>
            <View style={styles.earnCol}>
              <Text style={styles.earnVal}>{formatINR(totalDemoEarnings)}</Text>
              <Text style={styles.earnLbl}>Total Demo</Text>
            </View>
            <View style={styles.earnDivider} />
            <View style={styles.earnCol}>
              <Text style={styles.earnVal}>{formatINR(totalDemoEarnings)}</Text>
              <Text style={styles.earnLbl}>Monthly Demo</Text>
            </View>
            <View style={styles.earnDivider} />
            <View style={styles.earnCol}>
              <Text style={styles.earnVal}>{completedDeliveries.length}</Text>
              <Text style={styles.earnLbl}>Completed</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickGrid}>
          {[
            { label: 'Add a Trip', icon: 'add-circle-outline' as const, onPress: () => router.push('/traveller/add-trip') },
            { label: 'Find Parcels', icon: 'search-outline' as const, onPress: () => router.push('/traveller/find-parcels') },
            { label: 'My Deliveries', icon: 'cube-outline' as const, onPress: () => router.push('/traveller/deliveries') },
            { label: 'Demo Earnings', icon: 'wallet-outline' as const, onPress: () => router.push('/traveller/earnings') },
          ].map((item) => (
            <Pressable key={item.label} onPress={item.onPress} style={styles.quickTile}>
              <Ionicons name={item.icon} size={22} color={Colors.deepPurple} />
              <Text style={styles.quickLabel}>{item.label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Available Parcel Requests</Text>
          <Pressable onPress={() => router.push('/traveller/find-parcels')}>
            <Text style={styles.link}>See all</Text>
          </Pressable>
        </View>

        {availableParcels.length === 0 ? (
          <AppCard>
            <EmptyState
              iconName="search-outline"
              title="No open parcel requests"
              description={
                isDemo
                  ? 'Switch to Sender Role to create a demo parcel — it appears right here!'
                  : 'Live requests require verified traveller accounts.'
              }
              actionLabel="Add a Trip"
              onAction={() => router.push('/traveller/add-trip')}
            />
          </AppCard>
        ) : (
          <View style={styles.list}>
            {availableParcels.slice(0, 3).map((parcel) => (
              <ParcelCard
                key={parcel.id}
                parcel={parcel}
                showEarningsInstead
                actionLabel="Review Offer"
                onPress={() =>
                  router.push({
                    pathname: '/traveller/parcel-details',
                    params: { parcelId: parcel.id },
                  })
                }
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, gap: Spacing.lg, paddingBottom: Spacing.xxxl },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerCopy: { gap: 4, flex: 1 },
  greeting: { ...Typography.display, color: Colors.mainText },
  bellBtn: { width: 44, height: 44, borderRadius: Radius.md, backgroundColor: Colors.white, borderWidth: 1, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
  badgeDot: { position: 'absolute', top: 4, right: 4, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: Colors.orangeAccent, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  badgeDotText: { color: Colors.white, fontSize: 10, fontWeight: '800' },
  availCard: { paddingVertical: Spacing.sm },
  notice: { ...Typography.caption, color: Colors.error, marginTop: 4 },
  earnBanner: { backgroundColor: Colors.deepPurple, borderRadius: Radius.xxl, padding: Spacing.xl, gap: Spacing.md },
  earnTitle: { ...Typography.caption, color: '#E2D9FA', fontWeight: '600' },
  earnRow: { flexDirection: 'row', alignItems: 'center' },
  earnCol: { flex: 1, alignItems: 'center' },
  earnVal: { ...Typography.title, color: Colors.white },
  earnLbl: { ...Typography.micro, color: '#D4C8F7', marginTop: 2 },
  earnDivider: { width: 1, height: 34, backgroundColor: 'rgba(255,255,255,0.2)' },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { ...Typography.subheading, color: Colors.mainText },
  link: { ...Typography.label, color: Colors.primaryPurple },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  quickTile: { width: '48.5%', backgroundColor: Colors.white, borderRadius: Radius.xl, padding: Spacing.lg, borderWidth: 1, borderColor: Colors.border, gap: Spacing.xs },
  quickLabel: { ...Typography.label, color: Colors.mainText },
  list: { gap: Spacing.md },
});
