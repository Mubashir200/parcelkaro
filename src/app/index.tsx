import { Redirect } from 'expo-router';
import React from 'react';

import { LoadingState } from '@/components';
import { useApp } from '@/contexts/AppContext';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';

export default function EntryScreen() {
  const { isHydrating, onboardingCompleted, isAuthenticated, selectedRole, appMode } = useApp();
  const { ready, senderProfile, travellerProfile } = useParcelkaroData();

  if (isHydrating || !ready) {
    return <LoadingState message="Preparing Parcelkaro..." />;
  }

  if (!onboardingCompleted) {
    return <Redirect href="/onboarding" />;
  }

  if (!isAuthenticated) {
    return <Redirect href="/auth" />;
  }

  if (!selectedRole) {
    return <Redirect href="/role-selection" />;
  }

  if (selectedRole === 'sender') {
    return <Redirect href={senderProfile.setupCompleted ? '/sender/index' : '/sender-setup'} />;
  }

  if (!travellerProfile.setupCompleted) {
    return <Redirect href="/traveller-setup" />;
  }

  if (appMode === 'demo' && travellerProfile.kyc.status === 'not_started') {
    return <Redirect href="/traveller-kyc" />;
  }

  return <Redirect href="/traveller/index" />;
}
