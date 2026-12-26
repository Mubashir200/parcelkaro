import React from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

import { Colors, Spacing, Typography } from '@/theme/tokens';

interface ToggleRowProps {
  title: string;
  subtitle?: string;
  value: boolean;
  onValueChange: (next: boolean) => void;
  disabled?: boolean;
}

export function ToggleRow({
  title,
  subtitle,
  value,
  onValueChange,
  disabled = false,
}: ToggleRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: Colors.border, true: Colors.lavenderBorder }}
        thumbColor={value ? Colors.primaryPurple : '#F4F3F8'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...Typography.bodyMedium,
    color: Colors.mainText,
    fontWeight: '600',
  },
  subtitle: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
});
