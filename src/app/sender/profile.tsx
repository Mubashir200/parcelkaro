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
  EditProfileModal,
  ProfileAvatar,
  ProfilePhotoSheet,
  StatusBadge,
} from '@/components';
import { ROUTES } from '@/constants/routes';
import { useApp } from '@/contexts/AppContext';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import { Colors, Spacing, Typography } from '@/theme/tokens';

export default function SenderProfileScreen() {
  const { appMode, displayName, displayEmail, selectRole, signOut } = useApp();
  const {
    senderProfile,
    travellerProfile,
    userAvatarUri,
    saveUserAvatar,
    removeUserAvatar,
    updateSharedIdentity,
    resetDemoData,
  } = useParcelkaroData();
  const isDemo = appMode !== 'live';
  const [confirmReset, setConfirmReset] = useState(false);
  const [photoSheetOpen, setPhotoSheetOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const handleSwitchToTraveller = async () => {
    await selectRole('traveller');
    if (!travellerProfile.setupCompleted) {
      router.replace(ROUTES.travellerSetup);
      return;
    }
    if (isDemo && travellerProfile.kyc.status === 'not_started') {
      router.replace(ROUTES.travellerKyc);
      return;
    }
    router.replace(ROUTES.travellerHome);
  };

  const menuItems = [
    { label: 'Personal Information', icon: 'person-outline' as const, onPress: () => setEditOpen(true) },
    { label: 'Saved Addresses', icon: 'bookmark-outline' as const, onPress: () => router.push(ROUTES.savedAddresses) },
    { label: 'Payments & Receipts', icon: 'wallet-outline' as const, onPress: () => router.push(ROUTES.payments) },
    { label: 'Notifications', icon: 'notifications-outline' as const, onPress: () => router.push(ROUTES.notifications) },
    { label: 'Edit Sender Setup', icon: 'create-outline' as const, onPress: () => router.push(ROUTES.senderSetup) },
    { label: 'Help, Terms & Privacy', icon: 'help-circle-outline' as const, onPress: () => router.push(ROUTES.support) },
    ...(isDemo
      ? [{ label: 'Admin Foundation (Demo)', icon: 'shield-outline' as const, onPress: () => router.push(ROUTES.admin) }]
      : []),
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Sender Profile</Text>

        {isDemo ? (
          <DevModeBanner modeLabel="DEMO MODE · Local Profile & Photo" tone="demo" />
        ) : (
          <StatusBadge label="Live Supabase Account" tone="success" iconName="shield-checkmark" />
        )}

        <AppCard style={styles.profileCard}>
          <ProfileAvatar
            uri={userAvatarUri}
            name={senderProfile.fullName || displayName}
            size={68}
            editable
            onPress={() => setPhotoSheetOpen(true)}
          />
          <View style={styles.copy}>
            <Text numberOfLines={1} style={styles.name}>
              {senderProfile.fullName || displayName}
            </Text>
            <Text numberOfLines={1} style={styles.muted}>
              {senderProfile.email || displayEmail}
            </Text>
            <Text style={styles.muted}>
              {senderProfile.phone ? `+91 ${senderProfile.phone}` : 'Phone not set'}
            </Text>
            <View style={styles.badgeRow}>
              <StatusBadge label="Sender" tone="purple" />
            </View>
          </View>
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
              router.replace(ROUTES.onboarding);
            }}
          />
        </View>
      </ScrollView>

      <ProfilePhotoSheet
        visible={photoSheetOpen}
        currentUri={userAvatarUri}
        isDemo={isDemo}
        onClose={() => setPhotoSheetOpen(false)}
        onSavePhoto={saveUserAvatar}
        onRemovePhoto={removeUserAvatar}
      />

      <EditProfileModal
        visible={editOpen}
        fullName={senderProfile.fullName || displayName}
        email={senderProfile.email || displayEmail}
        phone={senderProfile.phone}
        isDemo={isDemo}
        onClose={() => setEditOpen(false)}
        onSave={updateSharedIdentity}
      />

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
  copy: { flex: 1, gap: 3 },
  name: { ...Typography.heading, color: Colors.mainText },
  muted: { ...Typography.caption, color: Colors.secondaryText },
  badgeRow: { flexDirection: 'row', gap: 6, marginTop: 4 },
  menuCard: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.lg },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.md },
  menuBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Colors.border },
  menuLabel: { flex: 1, ...Typography.bodyMedium, color: Colors.mainText },
  actions: { gap: Spacing.sm },
});
