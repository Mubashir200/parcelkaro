import React, { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Image,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '@/components/AppButton';
import { BrandAssets } from '@/constants/assets';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';

interface BrandedSplashScreenProps {
  message?: string;
  subtitle?: string;
  timeoutMs?: number;
  errorMessage?: string | null;
  onLayout?: (event: LayoutChangeEvent) => void;
  onRetry?: () => void;
  onFallbackToAuth?: () => void;
}

function WaveDot({ delayMs, reducedMotion }: { delayMs: number; reducedMotion: boolean }) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    if (reducedMotion) {
      cancelAnimation(scale);
      cancelAnimation(opacity);
      scale.value = 1;
      opacity.value = 0.85;
      return;
    }

    scale.value = withDelay(
      delayMs,
      withRepeat(
        withSequence(
          withTiming(1.35, { duration: 420, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.85, { duration: 420, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      ),
    );
    opacity.value = withDelay(
      delayMs,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 420 }),
          withTiming(0.35, { duration: 420 }),
        ),
        -1,
        false,
      ),
    );

    return () => {
      cancelAnimation(scale);
      cancelAnimation(opacity);
    };
  }, [delayMs, opacity, reducedMotion, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return <Animated.View style={[styles.dot, animatedStyle]} />;
}

export function BrandedSplashScreen({
  message = 'Preparing your journey...',
  subtitle = 'Getting everything ready for you.',
  timeoutMs = 8000,
  errorMessage = null,
  onLayout,
  onRetry,
  onFallbackToAuth,
}: BrandedSplashScreenProps) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  const floatY = useSharedValue(0);
  const barX = useSharedValue(-60);

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) setReducedMotion(enabled);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      setReducedMotion(enabled);
    });
    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);

  useEffect(() => {
    if (timeoutMs <= 0 || errorMessage) return;
    const timer = setTimeout(() => {
      setTimedOut(true);
    }, timeoutMs);
    return () => clearTimeout(timer);
  }, [errorMessage, timeoutMs]);

  useEffect(() => {
    if (reducedMotion) {
      cancelAnimation(floatY);
      cancelAnimation(barX);
      floatY.value = 0;
      barX.value = 0;
      return;
    }

    floatY.value = withRepeat(
      withSequence(
        withTiming(-8, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
      ),
      -1,
      false,
    );

    barX.value = withRepeat(
      withTiming(160, { duration: 1350, easing: Easing.inOut(Easing.ease) }),
      -1,
      false,
    );

    return () => {
      cancelAnimation(floatY);
      cancelAnimation(barX);
    };
  }, [barX, floatY, reducedMotion]);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  const barStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: barX.value }],
  }));

  const showRecovery = Boolean(errorMessage) || timedOut;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']} onLayout={onLayout}>
      <View style={styles.bgCircleTop} />
      <View style={styles.bgCircleBottom} />

      <View style={styles.center}>
        <Animated.View style={[styles.logoHalo, logoStyle]}>
          <View style={styles.logoCard}>
            <Image
              source={BrandAssets.logo}
              style={styles.logo}
              resizeMode="contain"
              accessibilityLabel="Parcelkaro logo"
            />
          </View>
        </Animated.View>

        <Text style={styles.wordmark}>
          Parcel<Text style={styles.wordmarkAccent}>karo</Text>
        </Text>
        <Text style={styles.tagline}>Your Parcel. Your Journey.</Text>
      </View>

      <View style={styles.footer}>
        {showRecovery ? (
          <View style={styles.recoveryCard}>
            <Text style={styles.recoveryTitle}>
              {errorMessage ? 'Could not finish loading' : 'Taking longer than expected'}
            </Text>
            <Text style={styles.recoveryText}>
              {errorMessage ??
                'We could not finish connecting to your session yet. You can retry or continue to Sign In.'}
            </Text>
            <View style={styles.recoveryBtns}>
              {onRetry ? (
                <AppButton
                  label="Retry"
                  size="md"
                  onPress={() => {
                    setTimedOut(false);
                    onRetry();
                  }}
                />
              ) : null}
              {onFallbackToAuth ? (
                <AppButton
                  label="Continue to Sign In"
                  variant="outline"
                  size="md"
                  onPress={onFallbackToAuth}
                />
              ) : null}
            </View>
          </View>
        ) : (
          <View style={styles.loadingBlock} accessibilityLiveRegion="polite">
            <View style={styles.progressTrack}>
              <Animated.View style={[styles.progressRunner, barStyle]} />
            </View>

            <View style={styles.dotsRow}>
              <WaveDot delayMs={0} reducedMotion={reducedMotion} />
              <WaveDot delayMs={180} reducedMotion={reducedMotion} />
              <WaveDot delayMs={360} reducedMotion={reducedMotion} />
            </View>

            <Text style={styles.message}>{message}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  bgCircleTop: {
    position: 'absolute',
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: Colors.lightLavender,
    top: -120,
    right: -100,
    opacity: 0.9,
  },
  bgCircleBottom: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: Colors.orangeSoft,
    bottom: -120,
    left: -100,
    opacity: 0.75,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xxl,
  },
  logoHalo: {
    width: 168,
    height: 168,
    borderRadius: 84,
    backgroundColor: Colors.lightLavender,
    borderWidth: 1.5,
    borderColor: Colors.lavenderBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  logoCard: {
    width: 132,
    height: 132,
    borderRadius: Radius.xxl,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  logo: {
    width: 108,
    height: 108,
  },
  wordmark: {
    fontSize: 36,
    lineHeight: 42,
    fontWeight: '800',
    letterSpacing: -0.8,
    color: Colors.mainText,
  },
  wordmarkAccent: {
    color: Colors.primaryPurple,
  },
  tagline: {
    ...Typography.subheading,
    color: Colors.secondaryText,
    marginTop: Spacing.xs,
    letterSpacing: 0.2,
  },
  footer: {
    paddingHorizontal: Spacing.xxl,
    paddingBottom: Spacing.xxxl,
    alignItems: 'center',
  },
  loadingBlock: {
    alignItems: 'center',
    gap: Spacing.md,
    width: '100%',
  },
  progressTrack: {
    width: 160,
    height: 5,
    borderRadius: Radius.pill,
    backgroundColor: Colors.lavenderBorder,
    overflow: 'hidden',
  },
  progressRunner: {
    width: 60,
    height: '100%',
    borderRadius: Radius.pill,
    backgroundColor: Colors.primaryPurple,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primaryPurple,
  },
  message: {
    ...Typography.subheading,
    color: Colors.mainText,
    fontWeight: '700',
  },
  subtitle: {
    ...Typography.caption,
    color: Colors.secondaryText,
    marginTop: -Spacing.xs,
  },
  recoveryCard: {
    width: '100%',
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    gap: Spacing.sm,
    ...Shadows.card,
  },
  recoveryTitle: {
    ...Typography.subheading,
    color: Colors.mainText,
    textAlign: 'center',
  },
  recoveryText: {
    ...Typography.caption,
    color: Colors.secondaryText,
    textAlign: 'center',
  },
  recoveryBtns: {
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
});
