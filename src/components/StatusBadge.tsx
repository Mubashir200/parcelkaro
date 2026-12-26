import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

export type StatusTone = 'purple' | 'orange' | 'success' | 'warning' | 'error' | 'info' | 'neutral';

interface StatusBadgeProps {
  label: string;
  tone?: StatusTone;
  iconName?: React.ComponentProps<typeof Ionicons>['name'];
}

const TONE_MAP: Record<StatusTone, { bg: string; fg: string }> = {
  purple: { bg: Colors.lightLavender, fg: Colors.deepPurple },
  orange: { bg: Colors.orangeSoft, fg: '#C46800' },
  success: { bg: Colors.successSoft, fg: '#15803D' },
  warning: { bg: Colors.warningSoft, fg: '#A16207' },
  error: { bg: Colors.errorSoft, fg: Colors.error },
  info: { bg: Colors.infoSoft, fg: Colors.info },
  neutral: { bg: '#EFEFF5', fg: Colors.secondaryText },
};

export function StatusBadge({ label, tone = 'purple', iconName }: StatusBadgeProps) {
  const palette = TONE_MAP[tone];

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      {iconName ? (
        <Ionicons name={iconName} size={13} color={palette.fg} style={styles.icon} />
      ) : null}
      <Text style={[styles.text, { color: palette.fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.md,
    paddingVertical: 5,
    borderRadius: Radius.pill,
  },
  icon: {
    marginRight: 4,
  },
  text: {
    ...Typography.micro,
    letterSpacing: 0.2,
  },
});
