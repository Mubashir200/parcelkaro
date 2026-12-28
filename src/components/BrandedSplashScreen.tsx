import React, { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Image,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
} from 'react-native';
import Animated, {
  Easing,
  FadeIn,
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

function PulseDot({ delayMs, reducedMotion }: { delayMs: number; reducedMotion: boolean }) {
  const opacity = useSharedValue(0.35);
  const scale = useSharedValue(0.88);

  useEffect(() => {
    if (reducedMotion) {
      cancelAnimation(opacity);
      cancelAnimation(scale);
      opacity.value = 0.85;
      scale.value = 1;
      return;
    }

    opacity.value = withDelay(
      delayMs,
      withRepeat(
        withSequence(
          withTiming(1, { duration: 480, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.28, { duration: 480, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      ),
    );
    scale.value = withDelay(
      delayMs,
      withRepeat(
        withSequence(
          withTiming(1.18, { duration: 480, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.85, { duration: 480, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      ),
    );

    return () => {
      cancelAnimation(opacity);
      cancelAnimation(scale);
    };
  }, [delayMs, opacity, reducedMotion, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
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
  const { width, height } = useWindowDimensions();
  const [reducedMotion, setReducedMotion] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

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

  const logoSize = Math.round(Math.max(96, Math.min(118, Math.min(width, height) * 0.27)));
  const cardSize = logoSize + 24;
  const showRecovery = Boolean(errorMessage) || timedOut;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']} onLayout={onLayout}>
      {/* Soft ambient lavender wash — subtle, lightweight, no heavy blurs */}
      <View style={styles.ambientTop} pointerEvents="none" />
      <View style={styles.ambientBottom} pointerEvents="none" />

      <Animated.View
        entering={reducedMotion ? undefined : FadeIn.duration(320).easing(Easing.out(Easing.cubic))}
        style={styles.centerComposition}
      >
        {/* Clean borderless logo surface (no circular outline ring) */}
        <View
          style={[
            styles.logoSurface,
            { width: cardSize, height: cardSize, borderRadius: Math.round(cardSize * 0.24) },
          ]}
        >
          <Image
            source={BrandAssets.logo}
            style={{ width: logoSize, height: logoSize }}
            resizeMode="contain"
            accessibilityLabel="Parcelkaro logo"
          />
        </View>

        <View style={styles.brandTextBlock}>
          <Text style={styles.wordmark}>
            Parcel<Text style={styles.wordmarkAccent}>karo</Text>
          </Text>
          <Text style={styles.tagline}>Your Parcel. Your Journey.</Text>
        </View>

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
          <View style={styles.loaderGroup} accessibilityLiveRegion="polite">
            <View style={styles.dotsRow}>
              <PulseDot delayMs={0} reducedMotion={reducedMotion} />
              <PulseDot delayMs={160} reducedMotion={reducedMotion} />
              <PulseDot delayMs={320} reducedMotion={reducedMotion} />
            </View>
            <Text style={styles.message}>{message}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
        )}
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  ambientTop: {
    position: 'absolute',
    width: 340,
    height: 340,
    borderRadius: 170,
    backgroundColor: Colors.lightLavender,
    top: -150,
    right: -110,
    opacity: 0.85,
  },
  ambientBottom: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: Colors.orangeSoft,
    bottom: -150,
    left: -100,
    opacity: 0.45,
  },
  centerComposition: {
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xxl,
    paddingBottom: Spacing.xl,
  },
  logoSurface: {
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  brandTextBlock: {
    alignItems: 'center',
    marginTop: Spacing.xl,
    gap: 4,
  },
  wordmark: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '800',
    letterSpacing: -0.7,
    color: Colors.mainText,
  },
  wordmarkAccent: {
    color: Colors.primaryPurple,
  },
  tagline: {
    ...Typography.bodyMedium,
    color: Colors.secondaryText,
    letterSpacing: 0.15,
  },
  loaderGroup: {
    alignItems: 'center',
    marginTop: Spacing.xxxl,
    gap: 6,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: Spacing.xs,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primaryPurple,
  },
  message: {
    ...Typography.bodyMedium,
    color: Colors.mainText,
    fontWeight: '600',
    textAlign: 'center',
  },
  subtitle: {
    ...Typography.caption,
    color: Colors.secondaryText,
    textAlign: 'center',
  },
  recoveryCard: {
    width: '100%',
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    gap: Spacing.sm,
    marginTop: Spacing.xxl,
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
