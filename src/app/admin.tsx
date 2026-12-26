import { router } from 'expo-router';
import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader, ErrorState } from '@/components';
import { Colors } from '@/theme/tokens';

export default function AdminFoundationScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <AppHeader title="Admin Console" onBack={() => router.back()} />
      <ErrorState
        title="Restricted Area"
        message="Admin functionality is restricted to authorized server-verified admin roles and is not available in the Parcelkaro mobile app."
        retryLabel="Go Back"
        onRetry={() => router.back()}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
});
