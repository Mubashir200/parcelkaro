import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton, AppCard, DevModeBanner, StatusBadge } from '@/components';
import { FeatureAssets, OnboardingAssets } from '@/constants/assets';
import { useApp } from '@/contexts/AppContext';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

const STAGE_ITEMS = [
  { label: 'Stage 0 — Project Foundation, Dev Client & Git', done: true },
  { label: 'Stage 1 — Brand Assets & 9-Screen Intro Wizard', done: true },
  { label: 'Stage 2 — Auth, Callback & Role Selection', done: true },
  { label: 'Stage 3 — Sender Account Setup Wizard', done: false },
  { label: 'Stage 4 — Traveller Setup, OTP & KYC Wizard', done: false },
  { label: 'Stage 5 — Sender Dashboard & Parcel Booking', done: false },
  { label: 'Stage 6 — Traveller Dashboard & Delivery Flow', done: false },
  { label: 'Stage 7 — Maps, GPS & Supabase Realtime', done: false },
  { label: 'Stage 8 — Payments, Admin, Security & Play Store', done: false },
] as const;

export default function StageStatusScreen() {
  const {
    appMode,
    displayName,
    displayEmail,
    selectedRole,
    travellerStatus,
    supabaseReady,
    signOut,
  } = useApp();

  const isTraveller = selectedRole === 'traveller';

  const handleSignOut = async () => {
    await signOut();
    router.replace('/onboarding');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.badgeRow}>
          {appMode === 'demo' ? (
            <DevModeBanner modeLabel="Demo Mode · Local Simulation" tone="demo" />
          ) : (
            <StatusBadge
              label={supabaseReady ? 'Live Supabase Session' : 'Live Mode Pending Config'}
              tone="success"
              iconName="shield-checkmark"
            />
          )}
        </View>

        <View style={styles.hero}>
          <Image
            source={isTraveller ? FeatureAssets.otpPhoneLock : OnboardingAssets.successBadge}
            style={styles.heroImage}
            resizeMode="contain"
          />
          <Text style={styles.title}>
            {isTraveller ? 'Traveller Role Selected' : 'Sender Role Selected'}
          </Text>
          <Text style={styles.subtitle}>
            Stages 0–2 are complete. The next step is building the{' '}
            {isTraveller ? 'Traveller Setup, OTP & KYC Wizard (Stage 4)' : 'Sender Account Setup Wizard (Stage 3)'}.
          </Text>
        </View>

        <AppCard style={styles.summaryCard}>
          <Text style={styles.sectionTitle}>Active Session Summary</Text>
          <View style={styles.row}>
            <Text style={styles.key}>Name</Text>
            <Text style={styles.value}>{displayName || 'Not set'}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.key}>Email</Text>
            <Text style={styles.value}>{displayEmail || 'Not set'}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.key}>Mode</Text>
            <StatusBadge
              label={appMode === 'demo' ? 'Demo (Local)' : 'Live (Supabase)'}
              tone={appMode === 'demo' ? 'orange' : 'success'}
            />
          </View>
          <View style={styles.row}>
            <Text style={styles.key}>Role</Text>
            <StatusBadge
              label={isTraveller ? 'Traveller' : 'Sender'}
              tone={isTraveller ? 'orange' : 'purple'}
            />
          </View>
          {isTraveller ? (
            <View style={styles.row}>
              <Text style={styles.key}>KYC Approval</Text>
              <StatusBadge
                label={
                  travellerStatus === 'approved'
                    ? 'Approved'
                    : travellerStatus === 'pending_review'
                      ? 'Pending Review'
                      : 'Not Started'
                }
                tone={travellerStatus === 'approved' ? 'success' : 'warning'}
              />
            </View>
          ) : null}
        </AppCard>

        <AppCard style={styles.roadmapCard}>
          <Text style={styles.sectionTitle}>Rebuild Stage Status</Text>
          <View style={styles.stageList}>
            {STAGE_ITEMS.map((item) => (
              <View key={item.label} style={styles.stageRow}>
                <Ionicons
                  name={item.done ? 'checkmark-circle' : 'time-outline'}
                  size={18}
                  color={item.done ? Colors.success : Colors.mutedText}
                />
                <Text style={[styles.stageLabel, item.done && styles.stageLabelDone]}>
                  {item.label}
                </Text>
              </View>
            ))}
          </View>
        </AppCard>

        <View style={styles.actions}>
          <AppButton
            label="Switch Role"
            variant="outline"
            onPress={() => router.replace('/role-selection')}
          />
          <AppButton
            label="Log Out (Return to Intro Screen 1)"
            variant="ghost"
            onPress={() => void handleSignOut()}
            testID="stage-logout-button"
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl,
    gap: Spacing.lg,
  },
  badgeRow: {
    alignItems: 'center',
  },
  hero: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  heroImage: {
    width: 190,
    height: 132,
    marginBottom: Spacing.md,
  },
  title: {
    ...Typography.title,
    color: Colors.mainText,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.secondaryText,
    textAlign: 'center',
    maxWidth: 330,
  },
  summaryCard: {
    gap: Spacing.md,
  },
  roadmapCard: {
    gap: Spacing.md,
  },
  sectionTitle: {
    ...Typography.subheading,
    color: Colors.mainText,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingTop: Spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  key: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  value: {
    ...Typography.label,
    color: Colors.mainText,
    flexShrink: 1,
    textAlign: 'right',
  },
  stageList: {
    gap: Spacing.sm,
  },
  stageRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    paddingVertical: 2,
  },
  stageLabel: {
    flex: 1,
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  stageLabelDone: {
    color: Colors.mainText,
    fontWeight: '600',
  },
  actions: {
    gap: Spacing.sm,
    paddingTop: Spacing.xs,
    borderRadius: Radius.lg,
  },
});
