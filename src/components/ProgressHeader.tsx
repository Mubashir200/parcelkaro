import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

interface ProgressHeaderProps {
  currentStep: number;
  totalSteps: number;
  showBack?: boolean;
  onBack?: () => void;
  rightLabel?: string;
  onRightPress?: () => void;
  reducedMotion?: boolean;
}

export function ProgressHeader({
  currentStep,
  totalSteps,
  showBack = false,
  onBack,
  rightLabel,
  onRightPress,
  reducedMotion = false,
}: ProgressHeaderProps) {
  const ratio = totalSteps > 0 ? Math.min(1, Math.max(0, currentStep / totalSteps)) : 0;
  const targetPct = Math.round(ratio * 100);
  const progressPct = useSharedValue(targetPct);

  useEffect(() => {
    if (reducedMotion) {
      cancelAnimation(progressPct);
      progressPct.value = targetPct;
      return;
    }
    progressPct.value = withTiming(targetPct, { duration: 260 });
    return () => {
      cancelAnimation(progressPct);
    };
  }, [progressPct, reducedMotion, targetPct]);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressPct.value}%`,
  }));

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.leftSlot}>
          {showBack && onBack ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Previous step"
              hitSlop={10}
              onPress={onBack}
              style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
            >
              <Ionicons name="chevron-back" size={20} color={Colors.mainText} />
            </Pressable>
          ) : (
            <Text style={styles.stepLabel}>
              {currentStep} / {totalSteps}
            </Text>
          )}
        </View>

        <View style={styles.trackWrapper}>
          <View style={styles.track}>
            <Animated.View style={[styles.fill, progressStyle]} />
          </View>
        </View>

        <View style={styles.rightSlot}>
          {rightLabel && onRightPress ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={rightLabel}
              hitSlop={10}
              onPress={onRightPress}
              style={({ pressed }) => [styles.skipBtn, pressed && styles.pressed]}
            >
              <Text style={styles.skipText}>{rightLabel}</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    minHeight: 40,
  },
  leftSlot: {
    minWidth: 44,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  rightSlot: {
    minWidth: 48,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: Radius.md,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepLabel: {
    ...Typography.label,
    color: Colors.secondaryText,
  },
  trackWrapper: {
    flex: 1,
  },
  track: {
    height: 6,
    borderRadius: Radius.pill,
    backgroundColor: Colors.lightLavender,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: Radius.pill,
    backgroundColor: Colors.primaryPurple,
  },
  skipBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: Radius.pill,
    backgroundColor: Colors.lightLavender,
  },
  skipText: {
    ...Typography.label,
    color: Colors.deepPurple,
  },
  pressed: {
    opacity: 0.7,
  },
});
