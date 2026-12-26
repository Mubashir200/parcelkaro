import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { Colors, Radius, Spacing } from '@/theme/tokens';

export function SkeletonCard() {
  const opacity = useSharedValue(0.5);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 750 }),
        withTiming(0.45, { duration: 750 }),
      ),
      -1,
      false,
    );
    return () => {
      cancelAnimation(opacity);
    };
  }, [opacity]);

  const pulse = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.card, pulse]}>
      <View style={styles.lineShort} />
      <View style={styles.lineFull} />
      <View style={styles.lineMid} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  lineShort: {
    height: 14,
    width: '38%',
    borderRadius: Radius.sm,
    backgroundColor: Colors.lightLavender,
  },
  lineFull: {
    height: 18,
    width: '85%',
    borderRadius: Radius.sm,
    backgroundColor: Colors.lightLavender,
  },
  lineMid: {
    height: 14,
    width: '62%',
    borderRadius: Radius.sm,
    backgroundColor: Colors.lightLavender,
  },
});
