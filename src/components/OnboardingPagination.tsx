import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { Colors, Radius } from '@/theme/tokens';

interface OnboardingPaginationProps {
  total: number;
  activeIndex: number;
  onSelectIndex?: (index: number) => void;
  reducedMotion?: boolean;
}

function PaginationDot({
  active,
  index,
  onPress,
  reducedMotion,
}: {
  active: boolean;
  index: number;
  onPress?: (index: number) => void;
  reducedMotion?: boolean;
}) {
  const progress = useSharedValue(active ? 1 : 0);

  useEffect(() => {
    const target = active ? 1 : 0;
    if (reducedMotion) {
      cancelAnimation(progress);
      progress.value = target;
      return;
    }
    progress.value = withTiming(target, { duration: 220 });
    return () => {
      cancelAnimation(progress);
    };
  }, [active, progress, reducedMotion]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: interpolate(progress.value, [0, 1], [8, 24]),
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [Colors.lavenderBorder, Colors.primaryPurple],
    ),
  }));

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      accessibilityLabel={`Slide ${index + 1}`}
      hitSlop={8}
      onPress={() => onPress?.(index)}
    >
      <Animated.View style={[styles.dot, animatedStyle]} />
    </Pressable>
  );
}

export function OnboardingPagination({
  total,
  activeIndex,
  onSelectIndex,
  reducedMotion = false,
}: OnboardingPaginationProps) {
  return (
    <View
      style={styles.container}
      accessibilityRole="tablist"
      accessibilityLabel={`Step ${activeIndex + 1} of ${total}`}
    >
      {Array.from({ length: total }).map((_, idx) => (
        <PaginationDot
          key={idx}
          index={idx}
          active={idx === activeIndex}
          onPress={onSelectIndex}
          reducedMotion={reducedMotion}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    height: 8,
    borderRadius: Radius.pill,
  },
});
