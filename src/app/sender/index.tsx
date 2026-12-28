import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AppButton,
  AppCard,
  EmptyState,
  ParcelCard,
  ProfileAvatar,
  ResponsiveContainer,
} from '@/components';
import { BrandAssets, OnboardingAssets } from '@/constants/assets';
import { ROUTES } from '@/constants/routes';
import { useApp } from '@/contexts/AppContext';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';

export default function SenderHomeScreen() {
  const { displayName, profileLoadError } = useApp();
  const {
    store,
    senderProfile,
    userAvatarUri,
    unreadNotificationsCount,
    backendStatus,
    backendNotice,
  } = useParcelkaroData();

  const visibleParcels = backendStatus === 'live_connected' ? store.parcels : [];
  const activeParcels = visibleParcels.filter(
    (p) => p.status !== 'delivered' && p.status !== 'cancelled',
  );
  const deliveredCount = visibleParcels.filter((p) => p.status === 'delivered').length;
  const featuredParcel = activeParcels[0];

  const firstName = (senderProfile.fullName || displayName || 'Sender').split(' ')[0];
  const cityLabel = senderProfile.address?.city || 'Set pickup city';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ResponsiveContainer style={styles.inner}>
        <View style={styles.header}>
          <View style={styles.brandLeft}>
            <Image source={BrandAssets.logo} style={styles.logo} resizeMode="contain" />
            <View>
              <Text style={styles.greeting}>Hello, {firstName}</Text>
              <Text style={styles.subGreeting}>Sender Dashboard</Text>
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
              name={senderProfile.fullName || displayName}
              size={44}
              onPress={() => router.push(ROUTES.senderProfile)}
            />
          </View>
        </View>

        {backendNotice || profileLoadError ? (
          <View style={styles.setupBanner}>
            <Ionicons name="cloud-offline-outline" size={16} color="#92400E" />
            <Text style={styles.setupBannerText}>{profileLoadError ?? backendNotice}</Text>
          </View>
        ) : null}

        <Pressable
          onPress={() => router.push('/saved-addresses')}
          style={styles.locationBar}
        >
          <Ionicons name="location-outline" size={18} color={Colors.primaryPurple} />
          <Text numberOfLines={1} style={styles.locationText}>
            Pickup: <Text style={styles.locationCity}>{cityLabel}</Text>
          </Text>
          <Text style={styles.changeLink}>Change</Text>
        </Pressable>

        <View style={styles.heroCard}>
          <View style={styles.heroCopy}>
            <Text style={styles.heroTitle}>Send a Parcel</Text>
            <Text style={styles.heroDesc}>
              Book a delivery along real travel routes with indicative pricing.
            </Text>
            <View style={styles.heroBtn}>
              <AppButton
                label="Book a Parcel"
                size="md"
                fullWidth={false}
                onPress={() => router.push('/sender/book')}
                rightIcon={<Ionicons name="arrow-forward" size={16} color={Colors.white} />}
              />
            </View>
          </View>
          <Image
            source={OnboardingAssets.welcomeParcel}
            style={styles.heroArt}
            resizeMode="contain"
          />
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{visibleParcels.length}</Text>
            <Text style={styles.statLabel}>Total Parcels</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: Colors.primaryPurple }]}>
              {activeParcels.length}
            </Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: Colors.success }]}>{deliveredCount}</Text>
            <Text style={styles.statLabel}>Delivered</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickGrid}>
          {[
            { label: 'My Parcels', icon: 'cube-outline' as const, onPress: () => router.push('/sender/parcels') },
            { label: 'Track Parcel', icon: 'navigate-outline' as const, onPress: () => router.push('/sender/track') },
            { label: 'Saved Addresses', icon: 'bookmark-outline' as const, onPress: () => router.push('/saved-addresses') },
            { label: 'Help & Support', icon: 'help-circle-outline' as const, onPress: () => router.push('/support') },
          ].map((item) => (
            <Pressable key={item.label} onPress={item.onPress} style={styles.quickTile}>
              <View style={styles.quickIcon}>
                <Ionicons name={item.icon} size={20} color={Colors.primaryPurple} />
              </View>
              <Text style={styles.quickLabel}>{item.label}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Active Parcel</Text>
          {activeParcels.length > 0 ? (
            <Pressable onPress={() => router.push('/sender/parcels')}>
              <Text style={styles.changeLink}>View all</Text>
            </Pressable>
          ) : null}
        </View>

        {featuredParcel ? (
          <ParcelCard
            parcel={featuredParcel}
            actionLabel="Track"
            onPress={() =>
              router.push({ pathname: '/sender/track', params: { parcelId: featuredParcel.id } })
            }
          />
        ) : (
          <AppCard>
            <EmptyState
              iconName="cube-outline"
              title="No parcels yet"
              description="No parcels yet. Book your first delivery."
              actionLabel="Book Your First Parcel"
              onAction={() => router.push('/sender/book')}
            />
          </AppCard>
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
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brandLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  logo: { width: 42, height: 42 },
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
  locationBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  locationText: { flex: 1, ...Typography.caption, color: Colors.secondaryText },
  locationCity: { color: Colors.mainText, fontWeight: '700' },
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
  changeLink: { ...Typography.label, color: Colors.primaryPurple },
  heroCard: {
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
  heroCopy: { flex: 1, gap: Spacing.xs },
  heroTitle: { ...Typography.title, color: Colors.deepPurple },
  heroDesc: { ...Typography.caption, color: Colors.secondaryText },
  heroBtn: { marginTop: Spacing.sm, alignSelf: 'flex-start', minWidth: 164 },
  heroArt: { width: 105, height: 95 },
  summaryRow: { flexDirection: 'row', gap: Spacing.sm },
  statCard: {
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: { ...Typography.title, color: Colors.mainText },
  statLabel: { ...Typography.micro, color: Colors.secondaryText, textAlign: 'center', marginTop: 2 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { ...Typography.subheading, color: Colors.mainText },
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
});
