import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AppButton,
  AppCard,
  ConfirmationModal,
  DevModeBanner,
  StatusBadge,
} from '@/components';
import { useApp } from '@/contexts/AppContext';
import { ROUTES } from '@/constants/routes';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

export default function SenderProfileScreen() {
  const { appMode, displayName, displayEmail, selectRole, signOut } = useApp();
  const { senderProfile, travellerProfile, resetDemoData } = useParcelkaroData();
  const isDemo = appMode !== 'live';
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSwitchToTraveller = async () => {
    await selectRole('traveller');
    if (!travellerProfile.setupCompleted) {
      router.replace('/traveller-setup');
      return;
    }
    if (isDemo && travellerProfile.kyc.status === 'not_started') {
      router.replace('/traveller-kyc');
      return;
    }
    router.replace(ROUTES.travellerHome);
  };

  const menuItems = [
    { label: 'Saved Addresses', icon: 'bookmark-outline' as const, onPress: () => router.push('/saved-addresses') },
    { label: 'Payments & Receipts', icon: 'wallet-outline' as const, onPress: () => router.push('/payments') },
    { label: 'Notifications', icon: 'notifications-outline' as const, onPress: () => router.push('/notifications') },
    { label: 'Edit Sender Setup', icon: 'create-outline' as const, onPress: () => router.push('/sender-setup') },
    { label: 'Help, Terms & Privacy', icon: 'help-circle-outline' as const, onPress: () => router.push('/support') },
    ...(isDemo
      ? [{ label: 'Admin Foundation (Demo)', icon: 'shield-outline' as const, onPress: () => router.push('/admin') }]
      : []),
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Sender Profile</Text>

        {isDemo ? <DevModeBanner modeLabel="DEMO MODE · Local Profile" tone="demo" /> : null}

        <AppCard style={styles.profileCard}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={28} color={Colors.primaryPurple} />
          </View>
          <View style={styles.copy}>
            <Text style={styles.name}>{senderProfile.fullName || displayName}</Text>
            <Text style={styles.muted}>{senderProfile.email || displayEmail}</Text>
            <Text style={styles.muted}>
              {senderProfile.phone ? `+91 ${senderProfile.phone}` : 'Phone not set'}
            </Text>
          </View>
          <StatusBadge label="Sender" tone="purple" />
        </AppCard>

        <AppCard style={styles.menuCard}>
          {menuItems.map((item, idx) => (
            <Pressable
              key={item.label}
              onPress={item.onPress}
              style={[styles.menuRow, idx > 0 && styles.menuBorder]}
            >
              <Ionicons name={item.icon} size={20} color={Colors.primaryPurple} />
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Ionicons name="chevron-forward" size={18} color={Colors.mutedText} />
            </Pressable>
          ))}
        </AppCard>

        <View style={styles.actions}>
          <AppButton
            label="Switch to Traveller Role"
            variant="secondary"
            onPress={() => void handleSwitchToTraveller()}
          />
          {isDemo ? (
            <AppButton
              label="Reset Demo Data"
              variant="outline"
              size="md"
              onPress={() => setConfirmReset(true)}
            />
          ) : null}
          <AppButton
            label="Log Out"
            variant="ghost"
            onPress={async () => {
              await signOut();
              router.replace('/onboarding');
            }}
          />
        </View>
      </ScrollView>

      <ConfirmationModal
        visible={confirmReset}
        title="Reset Demo Data?"
        description="This restores sample parcels, trips, payments, and profiles locally inside Demo Mode. Live Supabase accounts are never affected."
        confirmLabel="Reset Demo"
        danger
        onConfirm={() => {
          void resetDemoData();
          setConfirmReset(false);
        }}
        onCancel={() => setConfirmReset(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, gap: Spacing.lg, paddingBottom: Spacing.xxxl },
  title: { ...Typography.display, color: Colors.mainText },
  profileCard: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  avatar: { width: 56, height: 56, borderRadius: Radius.pill, backgroundColor: Colors.lightLavender, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, gap: 2 },
  name: { ...Typography.subheading, color: Colors.mainText },
  muted: { ...Typography.caption, color: Colors.secondaryText },
  menuCard: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.lg },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.md },
  menuBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Colors.border },
  menuLabel: { flex: 1, ...Typography.bodyMedium, color: Colors.mainText },
  actions: { gap: Spacing.sm },
});
