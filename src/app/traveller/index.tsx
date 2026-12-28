import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AppButton,
  AppCard,
  DeliveryCard,
  EmptyState,
  ParcelCard,
  ProfileAvatar,
  ResponsiveContainer,
  RouteMapCard,
  StatusBadge,
  ToggleRow,
} from '@/components';
import { BrandAssets, OnboardingAssets } from '@/constants/assets';
import { ROUTES } from '@/constants/routes';
import { useApp } from '@/contexts/AppContext';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import { formatINR } from '@/services/pricingService';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';

export default function TravellerHomeScreen() {
  const { displayName, profileLoadError, travellerStatus } = useApp();
  const {
    store,
    travellerProfile,
    userAvatarUri,
    unreadNotificationsCount,
    backendStatus,
    backendNotice,
    toggleTravellerAvailability,
  } = useParcelkaroData();
  const [availNotice, setAvailNotice] = useState<string | undefined>();

  const liveReady = backendStatus === 'live_connected';
  const availableParcels = liveReady
    ? store.parcels.filter(
        (p) => p.status === 'pending' && !store.declinedParcelIds.includes(p.id),
      )
    : [];

  const activeDeliveries = liveReady
    ? store.deliveries.filter((d) => d.status !== 'delivered' && d.status !== 'cancelled')
    : [];
  const completedDeliveries = liveReady
    ? store.deliveries.filter((d) => d.status === 'delivered')
    : [];
  const upcomingTrip = liveReady ? store.trips.find((t) => t.status === 'active') : undefined;

  const todayPrefix = new Date().toISOString().slice(0, 10);
  const todayEarnings = completedDeliveries
    .filter((d) => (d.completedAt ?? d.updatedAt).slice(0, 10) === todayPrefix)
    .reduce((sum, d) => sum + d.earningsAmount, 0);
  const monthlyEarnings = completedDeliveries.reduce((sum, d) => sum + d.earningsAmount, 0);

  const firstName = (travellerProfile.fullName || displayName || 'Traveller').split(' ')[0];
  const activeDelivery = activeDeliveries[0];

  const kycBadgeLabel =
    travellerStatus === 'approved'
      ? 'Verified Traveller'
      : 'Live Traveller · Verification Pending';

  const handleToggleAvail = async () => {
    setAvailNotice(undefined);
    const res = await toggleTravellerAvailability();
    if (!res.ok) setAvailNotice(res.error);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ResponsiveContainer style={styles.inner}>
        {/* Header — visual sibling of Sender Dashboard */}
        <View style={styles.header}>
          <View style={styles.brandLeft}>
            <Image source={BrandAssets.logo} style={styles.logo} resizeMode="contain" />
            <View style={styles.greetingWrap}>
              <Text numberOfLines={1} style={styles.greeting}>
                Hello, {firstName}
              </Text>
              <Text style={styles.subGreeting}>Traveller Dashboard</Text>
            </View>
          </View>
          <View style={styles.headerRight}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Notifications"
              onPress={() => router.push(ROUTES.notifications)}
              style={styles.bellBtn}
            >
              <Ionicons name="notifications-outline" size={21} color={Colors.mainText} />
              {unreadNotificationsCount > 0 ? (
                <View style={styles.badgeDot}>
                  <Text style={styles.badgeDotText}>
                    {unreadNotificationsCount > 9 ? '9+' : unreadNotificationsCount}
                  </Text>
                </View>
              ) : null}
            </Pressable>
            <ProfileAvatar
              uri={userAvatarUri}
              name={travellerProfile.fullName || displayName}
              size={44}
              onPress={() => router.push(ROUTES.travellerProfile)}
              fallbackIcon="person"
            />
          </View>
        </View>

        {/* Compact Status Pill */}
        <View style={styles.statusRow}>
          <StatusBadge
            label={kycBadgeLabel}
            tone={travellerStatus === 'approved' ? 'success' : 'warning'}
            iconName={travellerStatus === 'approved' ? 'shield-checkmark' : 'shield-outline'}
          />
        </View>

        {backendNotice || profileLoadError ? (
          <View style={styles.setupBanner}>
            <Ionicons name="cloud-offline-outline" size={16} color="#92400E" />
            <Text style={styles.setupBannerText}>{profileLoadError ?? backendNotice}</Text>
          </View>
        ) : null}

        {/* Travel Route / Upcoming Trip Card */}
        {upcomingTrip ? (
          <View style={styles.tripWrap}>
            <RouteMapCard
              originCity={upcomingTrip.originCity}
              destinationCity={upcomingTrip.destinationCity}
              originCoords={upcomingTrip.originCoords}
              destinationCoords={upcomingTrip.destinationCoords}
              isDemo={false}
              label={`UPCOMING TRIP · ${upcomingTrip.travelMode.toUpperCase()}`}
            />
            <View style={styles.tripFooter}>
              <Text style={styles.tripMeta}>
                {new Date(upcomingTrip.departureIso).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                })}{' '}
                · {upcomingTrip.availableCapacityKg} kg avail.
              </Text>
              <Pressable onPress={() => router.push(ROUTES.travellerTrips)}>
                <Text style={styles.link}>View Trip</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <View style={styles.heroTripCard}>
            <View style={styles.heroTripCopy}>
              <Text style={styles.heroTripTitle}>Plan Your Journey</Text>
              <Text style={styles.heroTripDesc}>
                Add your route so matching parcel requests can appear on your trip.
              </Text>
              <View style={styles.heroTripBtn}>
                <AppButton
                  label="Add a Trip"
                  size="md"
                  fullWidth={false}
                  onPress={() => router.push(ROUTES.travellerAddTrip)}
                  rightIcon={<Ionicons name="arrow-forward" size={16} color={Colors.white} />}
                />
              </View>
            </View>
            <Image
              source={OnboardingAssets.traveller}
              style={styles.heroArt}
              resizeMode="contain"
            />
          </View>
        )}

        {/* Compact Availability Card */}
        <AppCard style={styles.availCard}>
          <ToggleRow
            title={
              travellerStatus === 'approved'
                ? 'Available for Deliveries'
                : 'Unavailable (Pending KYC)'
            }
            subtitle={
              travellerStatus === 'approved'
                ? 'Toggle your live parcel request visibility.'
                : 'Real assignments require server-side KYC approval.'
            }
            value={travellerStatus === 'approved' ? travellerProfile.available : false}
            onValueChange={() => void handleToggleAvail()}
          />
          {availNotice ? <Text style={styles.notice}>{availNotice}</Text> : null}
        </AppCard>

        {/* Refined Compact Earnings Summary */}
        <View style={styles.earnCard}>
          <View style={styles.earnHead}>
            <Text style={styles.earnTag}>EARNINGS · PAYOUT INTEGRATION PENDING</Text>
            <Pressable onPress={() => router.push(ROUTES.travellerEarnings)}>
              <Text style={styles.earnLink}>Details</Text>
            </Pressable>
          </View>
          <View style={styles.earnRow}>
            <View style={styles.earnCol}>
              <Text style={styles.earnVal}>{formatINR(todayEarnings)}</Text>
              <Text style={styles.earnLbl}>Today</Text>
            </View>
            <View style={styles.earnDivider} />
            <View style={styles.earnCol}>
              <Text style={styles.earnVal}>{formatINR(monthlyEarnings)}</Text>
              <Text style={styles.earnLbl}>Monthly</Text>
            </View>
            <View style={styles.earnDivider} />
            <View style={styles.earnCol}>
              <Text style={styles.earnVal}>{completedDeliveries.length}</Text>
              <Text style={styles.earnLbl}>Completed</Text>
            </View>
          </View>
        </View>

        {/* Quick Actions — matched 2x2 tile rhythm to Sender Dashboard */}
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickGrid}>
          {[
            { label: 'Add a Trip', icon: 'add-circle-outline' as const, onPress: () => router.push(ROUTES.travellerAddTrip) },
            { label: 'Find Parcels', icon: 'search-outline' as const, onPress: () => router.push(ROUTES.travellerFindParcels) },
            { label: 'My Deliveries', icon: 'cube-outline' as const, onPress: () => router.push(ROUTES.travellerDeliveries) },
            { label: 'Earnings', icon: 'wallet-outline' as const, onPress: () => router.push(ROUTES.travellerEarnings) },
          ].map((item) => (
            <Pressable key={item.label} onPress={item.onPress} style={styles.quickTile}>
              <View style={styles.quickIcon}>
                <Ionicons name={item.icon} size={20} color={Colors.primaryPurple} />
              </View>
              <Text numberOfLines={1} style={styles.quickLabel}>
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Active Delivery Highlight */}
        {activeDelivery ? (
          <View style={styles.sectionBlock}>
            <Text style={styles.sectionTitle}>Active Delivery</Text>
            <DeliveryCard
              delivery={activeDelivery}
              parcel={store.parcels.find((p) => p.id === activeDelivery.parcelId)}
              onPress={() =>
                router.push({
                  pathname: '/traveller/delivery-flow',
                  params: { parcelId: activeDelivery.parcelId },
                })
              }
            />
          </View>
        ) : null}

        {/* Parcel Opportunities */}
        <View style={styles.sectionHead}>
          <View>
            <Text style={styles.sectionTitle}>Parcel Opportunities</Text>
            <Text style={styles.sectionSub}>Find parcels matching your journey.</Text>
          </View>
          <Pressable onPress={() => router.push(ROUTES.travellerFindParcels)}>
            <Text style={styles.link}>See All</Text>
          </Pressable>
        </View>

        {availableParcels.length === 0 ? (
          <AppCard>
            <EmptyState
              iconName="cube-outline"
              title="No matching parcels right now"
              description="No matching parcel requests available right now."
              actionLabel="Add a Trip"
              onAction={() => router.push(ROUTES.travellerAddTrip)}
            />
          </AppCard>
        ) : (
          <View style={styles.list}>
            {availableParcels.slice(0, 4).map((parcel) => (
              <ParcelCard
                key={parcel.id}
                parcel={parcel}
                showEarningsInstead
                actionLabel="View Details"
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
        </ResponsiveContainer>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, paddingBottom: Spacing.xxxl },
  inner: { gap: Spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.sm },
  brandLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flex: 1 },
  logo: { width: 42, height: 42 },
  greetingWrap: { flex: 1 },
  greeting: { ...Typography.heading, color: Colors.mainText },
  subGreeting: { ...Typography.caption, color: Colors.secondaryText },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  bellBtn: {
    width: 44,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 16,
    height: 16,
    borderRadius: Radius.pill,
    backgroundColor: Colors.orangeAccent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeDotText: { color: Colors.white, fontSize: 10, fontWeight: '800' },
  statusRow: { alignItems: 'flex-start' },
  setupBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    backgroundColor: Colors.warningSoft,
    borderWidth: 1,
    borderColor: '#F6D38A',
    borderRadius: Radius.lg,
    padding: Spacing.md,
  },
  setupBannerText: { flex: 1, ...Typography.caption, color: '#92400E' },
  tripWrap: { gap: Spacing.xs },
  tripFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xs,
  },
  tripMeta: { ...Typography.caption, color: Colors.secondaryText, fontWeight: '600' },
  heroTripCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.lightLavender,
    borderRadius: Radius.xxl,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Colors.lavenderBorder,
    gap: Spacing.sm,
    ...Shadows.card,
  },
  heroTripCopy: { flex: 1, gap: Spacing.xs },
  heroTripTitle: { ...Typography.title, color: Colors.deepPurple },
  heroTripDesc: { ...Typography.caption, color: Colors.secondaryText },
  heroTripBtn: { marginTop: Spacing.sm, alignSelf: 'flex-start', minWidth: 148 },
  heroArt: { width: 100, height: 90 },
  availCard: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.lg },
  notice: { ...Typography.caption, color: Colors.error, marginTop: 4 },
  earnCard: {
    backgroundColor: Colors.primaryPurple,
    borderRadius: Radius.xl,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
    ...Shadows.button,
  },
  earnHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  earnTag: { ...Typography.micro, color: '#EAE3FF', letterSpacing: 0.4 },
  earnLink: { ...Typography.micro, color: Colors.white, textDecorationLine: 'underline' },
  earnRow: { flexDirection: 'row', alignItems: 'center' },
  earnCol: { flex: 1, alignItems: 'center' },
  earnVal: { ...Typography.heading, color: Colors.white, fontWeight: '800' },
  earnLbl: { ...Typography.micro, color: '#DFD6FA', marginTop: 1, fontWeight: '500' },
  earnDivider: { width: 1, height: 28, backgroundColor: 'rgba(255,255,255,0.22)' },
  sectionBlock: { gap: Spacing.sm },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { ...Typography.subheading, color: Colors.mainText },
  sectionSub: { ...Typography.caption, color: Colors.secondaryText },
  link: { ...Typography.label, color: Colors.primaryPurple },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  quickTile: {
    width: '48.5%',
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  quickIcon: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    backgroundColor: Colors.lightLavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: { ...Typography.label, color: Colors.mainText, flex: 1 },
  list: { gap: Spacing.md },
});
