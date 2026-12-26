import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

export interface ChipOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ComponentProps<typeof Ionicons>['name'];
}

interface ChipSelectorProps<T extends string> {
  options: readonly ChipOption<T>[];
  selected: readonly T[];
  onToggle: (value: T) => void;
  multi?: boolean;
}

export function ChipSelector<T extends string>({
  options,
  selected,
  onToggle,
}: ChipSelectorProps<T>) {
  return (
    <View style={styles.wrap}>
      {options.map((opt) => {
        const active = selected.includes(opt.value);
        return (
          <Pressable
            key={opt.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onToggle(opt.value)}
            style={({ pressed }) => [
              styles.chip,
              active && styles.chipActive,
              pressed && styles.pressed,
            ]}
          >
            {opt.icon ? (
              <Ionicons
                name={opt.icon}
                size={15}
                color={active ? Colors.white : Colors.primaryPurple}
              />
            ) : null}
            <Text style={[styles.label, active && styles.labelActive]}>{opt.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: 9,
    borderRadius: Radius.pill,
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.primaryPurple,
    borderColor: Colors.primaryPurple,
  },
  pressed: {
    opacity: 0.85,
  },
  label: {
    ...Typography.label,
    color: Colors.mainText,
  },
  labelActive: {
    color: Colors.white,
  },
});
