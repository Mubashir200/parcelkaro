import { Redirect, router } from 'expo-router';
import React from 'react';

import { BrandedSplashScreen } from '@/components';
import { ROUTES } from '@/constants/routes';
import { useApp } from '@/contexts/AppContext';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';

export default function EntryScreen() {
  const { isHydrating, onboardingCompleted, isAuthenticated, selectedRole, appMode } = useApp();
  const { ready, senderProfile, travellerProfile } = useParcelkaroData();

  if (isHydrating || !ready) {
    return (
      <BrandedSplashScreen
        message="Preparing your journey..."
        onRetry={() => router.replace(ROUTES.root)}
        onFallbackToAuth={() => router.replace(ROUTES.auth)}
      />
    );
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
        href={senderProfile.setupCompleted ? ROUTES.senderHome : ROUTES.senderSetup}
      />
    );
  }

  if (!travellerProfile.setupCompleted) {
    return <Redirect href={ROUTES.travellerSetup} />;
  }

  if (appMode === 'demo' && travellerProfile.kyc.status === 'not_started') {
    return <Redirect href={ROUTES.travellerKyc} />;
  }

  return <Redirect href={ROUTES.travellerHome} />;
}
