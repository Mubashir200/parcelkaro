import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton, DevModeBanner, StatusBadge } from '@/components';
import { OnboardingAssets } from '@/constants/assets';
import { ROUTES } from '@/constants/routes';
import { useApp } from '@/contexts/AppContext';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import type { UserRole } from '@/types/app';

interface RoleOption {
  role: UserRole;
  title: string;
  description: string;
  image: ImageSourcePropType;
  badgeLabel: string;
  badgeTone: 'purple' | 'orange';
  footnote?: string;
}

const ROLE_OPTIONS: readonly RoleOption[] = [
  {
    role: 'sender',
    title: 'Send a Parcel',
    description: 'Send parcels through travellers travelling on your route.',
    image: OnboardingAssets.sendParcel,
    badgeLabel: 'Sender',
    badgeTone: 'purple',
  },
  {
    role: 'traveller',
    title: 'Travel & Earn',
    description: 'Carry eligible parcels during your journey.',
    image: OnboardingAssets.traveller,
    badgeLabel: 'Traveller',
    badgeTone: 'orange',
    footnote: 'Live Traveller access requires KYC & server approval.',
  },
];

export default function RoleSelectionScreen() {
  const { appMode, displayName, selectedRole, selectRole, signOut } = useApp();
  const { senderProfile, travellerProfile } = useParcelkaroData();
  const [picked, setPicked] = useState<UserRole | null>(selectedRole);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | undefined>();

  const handleContinue = async () => {
    if (!picked) return;
    setNotice(undefined);
    setSaving(true);
    try {
      const res = await selectRole(picked);
      if (!res.ok) {
        setNotice(res.warning ?? 'Could not save your role.');
        return;
      }
      if (picked === 'sender') {
        router.replace(senderProfile.setupCompleted ? ROUTES.senderHome : ROUTES.senderSetup);
        return;
      }
      if (!travellerProfile.setupCompleted) {
        router.replace(ROUTES.travellerSetup);
        return;
      }
      if (appMode === 'demo' && travellerProfile.kyc.status === 'not_started') {
        router.replace(ROUTES.travellerKyc);
        return;
      }
      router.replace(ROUTES.travellerHome);
    } finally {
      setSaving(false);
    }
  };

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
        <View style={styles.topRow}>
          {appMode === 'demo' ? (
            <DevModeBanner modeLabel="Demo Mode · Local Only" tone="demo" />
          ) : (
            <StatusBadge label="Live Account" tone="success" iconName="shield-checkmark" />
          )}
        </View>

        <View style={styles.headerBlock}>
          <Text style={styles.greeting}>
            Hi {displayName ? displayName.split(' ')[0] : 'there'}
          </Text>
          <Text style={styles.title}>Choose your role</Text>
          <Text style={styles.subtitle}>
            Select how you want to start with Parcelkaro. You can switch later.
          </Text>
        </View>

        <View style={styles.cards}>
          {ROLE_OPTIONS.map((option) => {
            const isSelected = picked === option.role;
            return (
              <Pressable
                key={option.role}
                accessibilityRole="radio"
                accessibilityState={{ checked: isSelected }}
                onPress={() => setPicked(option.role)}
                style={({ pressed }) => [
                  styles.roleCard,
                  isSelected && styles.roleCardSelected,
                  pressed && styles.pressed,
                ]}
                testID={`role-card-${option.role}`}
              >
                <View style={styles.cardHeader}>
                  <StatusBadge label={option.badgeLabel} tone={option.badgeTone} />
                  <View
                    style={[
                      styles.radioCircle,
                      isSelected && styles.radioCircleSelected,
                    ]}
                  >
                    {isSelected ? (
                      <Ionicons name="checkmark" size={14} color={Colors.white} />
                    ) : null}
                  </View>
                </View>

                <View style={styles.cardBody}>
                  <Image
                    source={option.image}
                    style={styles.roleImage}
                    resizeMode="contain"
                    accessibilityLabel={option.title}
                  />
                  <View style={styles.cardCopy}>
                    <Text style={styles.cardTitle}>{option.title}</Text>
                    <Text style={styles.cardDesc}>{option.description}</Text>
                    {option.footnote ? (
                      <View style={styles.footnoteRow}>
                        <Ionicons
                          name="shield-outline"
                          size={13}
                          color={Colors.secondaryText}
                        />
                        <Text style={styles.footnoteText}>{option.footnote}</Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              </Pressable>
            );
          })}
        </View>

        {notice ? <Text style={styles.noticeText}>{notice}</Text> : null}

        <View style={styles.footer}>
          <AppButton
            label="Continue"
            onPress={() => void handleContinue()}
            disabled={!picked}
            loading={saving}
            rightIcon={<Ionicons name="arrow-forward" size={18} color={Colors.white} />}
            testID="role-continue-button"
          />
          <AppButton
            label="Sign Out"
            variant="ghost"
            size="md"
            onPress={() => void handleSignOut()}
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
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  topRow: {
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  headerBlock: {
    marginBottom: Spacing.xxl,
  },
  greeting: {
    ...Typography.label,
    color: Colors.primaryPurple,
    marginBottom: Spacing.xs,
  },
  title: {
    ...Typography.display,
    color: Colors.mainText,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.secondaryText,
  },
  cards: {
    gap: Spacing.lg,
    marginBottom: Spacing.xl,
  },
  roleCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xxl,
    padding: Spacing.lg,
    borderWidth: 2,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  roleCardSelected: {
    borderColor: Colors.primaryPurple,
    backgroundColor: '#FAF8FF',
  },
  pressed: {
    opacity: 0.94,
    transform: [{ scale: 0.99 }],
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  radioCircle: {
    width: 24,
    height: 24,
    borderRadius: Radius.pill,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleSelected: {
    backgroundColor: Colors.primaryPurple,
    borderColor: Colors.primaryPurple,
  },
  cardBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  roleImage: {
    width: 108,
    height: 82,
  },
  cardCopy: {
    flex: 1,
    gap: 4,
  },
  cardTitle: {
    ...Typography.heading,
    color: Colors.mainText,
  },
  cardDesc: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  footnoteRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 4,
    marginTop: 4,
  },
  footnoteText: {
    flex: 1,
    ...Typography.micro,
    color: Colors.secondaryText,
    fontWeight: '500',
  },
  noticeText: {
    ...Typography.caption,
    color: Colors.error,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  footer: {
    marginTop: 'auto',
    gap: Spacing.sm,
    paddingTop: Spacing.lg,
  },
});
