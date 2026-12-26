import { router } from 'expo-router';
import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components';
import { ROUTES } from '@/constants/routes';
import { Colors, Spacing } from '@/theme/tokens';

export default function NotFoundScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <EmptyState
        iconName="compass-outline"
        title="Page not found"
        description="That Parcelkaro screen link could not be opened. Return home to continue where you left off."
        actionLabel="Go to Parcelkaro Home"
        onAction={() => router.replace(ROUTES.root)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.xl,
    backgroundColor: Colors.background,
  },
});
