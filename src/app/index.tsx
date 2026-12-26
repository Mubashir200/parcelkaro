import { Redirect } from 'expo-router';
import React from 'react';

import { LoadingState } from '@/components';
import { useApp } from '@/contexts/AppContext';

export default function EntryScreen() {
  const { isHydrating, onboardingCompleted, isAuthenticated, selectedRole } = useApp();

  if (isHydrating) {
    return <LoadingState message="Preparing Parcelkaro..." />;
  }

  if (!onboardingCompleted) {
    return <Redirect href="/onboarding" />;
  }

  if (isAuthenticated && selectedRole) {
    return <Redirect href="/stage-status" />;
  }

  if (isAuthenticated && !selectedRole) {
    return <Redirect href="/role-selection" />;
  }

  return <Redirect href="/auth" />;
}
