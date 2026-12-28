import { Redirect } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { ROUTES } from '@/constants/routes';
import { isTestWizardAccount } from '@/constants/testAccounts';
import { useApp } from '@/contexts/AppContext';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import { Colors } from '@/theme/tokens';

/**
 * Entry gatekeeper route.
 *
 * The branded splash overlay is owned exclusively by `src/app/_layout.tsx`
 * to prevent duplicate splash layers during cold launch and reload.
 */
export default function EntryScreen() {
  const { isHydrating, onboardingCompleted, isAuthenticated, selectedRole, displayEmail } = useApp();
  const { ready, senderProfile, travellerProfile } = useParcelkaroData();
  const alwaysShowWizard = isTestWizardAccount(displayEmail);

  if (isHydrating || !ready) {
    return <View style={styles.placeholder} />;
  }

  if (!onboardingCompleted) {
    return <Redirect href={ROUTES.onboarding} />;
  }

  if (!isAuthenticated) {
    return <Redirect href={ROUTES.auth} />;
  }

  if (!selectedRole) {
    return <Redirect href={ROUTES.roleSelection} />;
  }

  if (selectedRole === 'sender') {
    return (
      <Redirect
        href={
          !alwaysShowWizard && senderProfile.setupCompleted
            ? ROUTES.senderHome
            : ROUTES.senderSetup
        }
      />
    );
  }

  if (alwaysShowWizard || !travellerProfile.setupCompleted) {
    return <Redirect href={ROUTES.travellerSetup} />;
  }

  return <Redirect href={ROUTES.travellerHome} />;
}

const styles = StyleSheet.create({
  placeholder: {
    flex: 1,
    backgroundColor: Colors.background,
  },
});
