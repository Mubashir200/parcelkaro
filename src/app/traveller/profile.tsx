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

export default function TravellerProfileScreen() {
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

  const handleSwitchToSender = async () => {
    await selectRole('sender');
    router.replace(senderProfile.setupCompleted ? ROUTES.senderHome : ROUTES.senderSetup);
  };

  const menuItems = [
    { label: 'Personal Information', icon: 'person-outline' as const, onPress: () => setEditOpen(true) },
    { label: 'Travel Preferences', icon: 'car-outline' as const, onPress: () => router.push(ROUTES.travellerSetup) },
    { label: 'Saved Addresses', icon: 'bookmark-outline' as const, onPress: () => router.push(ROUTES.savedAddresses) },
    { label: 'KYC / Verification Status', icon: 'shield-checkmark-outline' as const, onPress: () => router.push(ROUTES.travellerKyc) },
    { label: 'Notifications', icon: 'notifications-outline' as const, onPress: () => router.push(ROUTES.notifications) },
    { label: 'Payments & Receipts', icon: 'wallet-outline' as const, onPress: () => router.push(ROUTES.payments) },
    { label: 'Help, Terms & Privacy', icon: 'help-circle-outline' as const, onPress: () => router.push(ROUTES.support) },
    ...(isDemo
      ? [{ label: 'Admin Preview (Demo)', icon: 'shield-outline' as const, onPress: () => router.push(ROUTES.admin) }]
      : []),
  ];

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Traveller Profile</Text>
        {isDemo ? (
          <DevModeBanner modeLabel="DEMO MODE · Local Profile & Photo" tone="demo" />
        ) : (
          <StatusBadge label="Live Supabase Account" tone="success" iconName="shield-checkmark" />
        )}

        <AppCard style={styles.profileCard}>
          <ProfileAvatar
            uri={userAvatarUri}
            name={travellerProfile.fullName || displayName}
            size={68}
            editable
            onPress={() => setPhotoSheetOpen(true)}
          />
          <View style={styles.copy}>
            <Text numberOfLines={1} style={styles.name}>
              {travellerProfile.fullName || displayName}
            </Text>
            <Text numberOfLines={1} style={styles.muted}>
              {travellerProfile.email || displayEmail}
            </Text>
            <Text style={styles.muted}>
              {travellerProfile.phone ? `+91 ${travellerProfile.phone}` : 'Phone not set'}
            </Text>
            <View style={styles.badgeRow}>
              <StatusBadge label="Traveller" tone="orange" />
              <StatusBadge
                label={isDemo ? travellerProfile.kyc.status : 'Live KYC Pending'}
                tone={travellerProfile.kyc.status === 'completed_demo' ? 'success' : 'warning'}
              />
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
            label="Switch to Sender Role"
            variant="secondary"
            onPress={() => void handleSwitchToSender()}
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
        fullName={travellerProfile.fullName || displayName}
        email={travellerProfile.email || displayEmail}
        phone={travellerProfile.phone}
        isDemo={isDemo}
        onClose={() => setEditOpen(false)}
        onSave={updateSharedIdentity}
      />

      <ConfirmationModal
        visible={confirmReset}
        title="Reset Demo Data?"
        description="Restores fresh local Demo trips, parcels, and earnings without touching Supabase."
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
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  menuCard: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.lg },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.md },
  menuBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Colors.border },
  menuLabel: { flex: 1, ...Typography.bodyMedium, color: Colors.mainText },
  actions: { gap: Spacing.sm },
});
