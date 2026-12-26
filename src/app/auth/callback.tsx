import * as Linking from 'expo-linking';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ErrorState, LoadingState } from '@/components';
import { ROUTES } from '@/constants/routes';
import { useApp } from '@/contexts/AppContext';
import { handleAuthCallbackUrl } from '@/services/authService';
import { Colors } from '@/theme/tokens';

export default function AuthCallbackScreen() {
  const params = useLocalSearchParams<{ url?: string; code?: string; error_description?: string }>();
  const linkedUrl = Linking.useURL();
  const { refreshLiveProfile } = useApp();
  const [error, setError] = useState<string | undefined>();
  const handledRef = useRef(false);

  const rawUrl =
    (typeof params.url === 'string' && params.url) ||
    linkedUrl ||
    (typeof params.code === 'string'
      ? `parcelkaro://auth/callback?code=${encodeURIComponent(params.code)}`
      : '') ||
    (typeof params.error_description === 'string'
      ? `parcelkaro://auth/callback?error_description=${encodeURIComponent(params.error_description)}`
      : '');

  useEffect(() => {
    if (handledRef.current || !rawUrl) return;
    handledRef.current = true;

    async function completeCallback() {
      const result = await handleAuthCallbackUrl(rawUrl);
      if (!result.ok || !result.data) {
        setError(result.error ?? 'Authentication link could not be verified.');
        return;
      }
      await refreshLiveProfile(result.data);
      if (result.flowType === 'recovery') {
        router.replace(ROUTES.resetPassword);
        return;
      }
      router.replace(ROUTES.roleSelection);
    }

    void completeCallback();
  }, [rawUrl, refreshLiveProfile]);

  const displayedError = error ?? (!rawUrl ? 'No authentication callback link was received.' : undefined);

  return (
    <SafeAreaView style={styles.safeArea}>
      {displayedError ? (
        <ErrorState
          title="Verification Link Failed"
          message={displayedError}
          retryLabel="Back to Sign In"
          onRetry={() => router.replace(ROUTES.auth)}
        />
      ) : (
        <LoadingState message="Completing secure sign-in..." />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
});
