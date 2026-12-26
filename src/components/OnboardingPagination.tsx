import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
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
  const animatedStyle = useAnimatedStyle(() => {
    const targetWidth = active ? 24 : 8;
    const duration = reducedMotion ? 0 : 220;
    return {
      width: withTiming(targetWidth, { duration }),
      backgroundColor: interpolateColor(
        withTiming(active ? 1 : 0, { duration }),
        [0, 1],
        [Colors.lavenderBorder, Colors.primaryPurple],
      ),
    };
  }, [active, reducedMotion]);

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
