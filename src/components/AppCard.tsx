import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Colors, Radius, Shadows, Spacing } from '@/theme/tokens';

interface AppCardProps {
  children: React.ReactNode;
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function AppCard({ children, selected = false, style }: AppCardProps) {
  return <View style={[styles.card, selected && styles.selected, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    borderWidth: 1.5,
    borderColor: Colors.border,
    ...Shadows.card,
  },
  selected: {
    borderColor: Colors.primaryPurple,
    backgroundColor: '#FAF8FF',
  },
});
