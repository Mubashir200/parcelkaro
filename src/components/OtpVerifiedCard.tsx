import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import { AppButton } from '@/components/AppButton';
import { StatusBadge } from '@/components/StatusBadge';
import { TEST_OTP_BANNER_LABEL } from '@/services/otpService';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';

export function maskPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return '+91 ••••';
  return `+91 ${'•'.repeat(Math.max(0, digits.length - 4))}${digits.slice(-4)}`;
}

const BURST_ANGLES = [0, 60, 120, 180, 240, 300] as const;

function BurstParticle({
  angleDeg,
  reducedMotion,
}: {
  angleDeg: number;
  reducedMotion: boolean;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      cancelAnimation(progress);
      progress.value = 0;
      return;
    }
    progress.value = withDelay(
      80,
      withTiming(1, { duration: 480, easing: Easing.out(Easing.cubic) }),
    );
    return () => {
      cancelAnimation(progress);
    };
  }, [progress, reducedMotion]);

  const rad = (angleDeg * Math.PI) / 180;
  const style = useAnimatedStyle(() => {
    const dist = 36 + progress.value * 30;
    const opacity = progress.value === 0 ? 0 : 1 - progress.value;
    return {
      opacity,
      transform: [
        { translateX: Math.cos(rad) * dist },
        { translateY: Math.sin(rad) * dist },
        { scale: 1 - progress.value * 0.4 },
      ],
    };
  });

  const isAccent = angleDeg % 120 === 0;
  return (
    <Animated.View
      style={[
        styles.particle,
        { backgroundColor: isAccent ? Colors.success : Colors.primaryPurple },
        style,
      ]}
    />
  );
}

interface OtpVerifiedCardProps {
  phone: string;
  isDemo: boolean;
  onContinue: () => void;
  continueLabel?: string;
}

export function OtpVerifiedCard({
  phone,
  isDemo,
  onContinue,
  continueLabel = 'Continue',
}: OtpVerifiedCardProps) {
  const [reducedMotion, setReducedMotion] = useState(false);
  const scale = useSharedValue(0.85);
  const opacity = useSharedValue(0);

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) setReducedMotion(enabled);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      cancelAnimation(scale);
      cancelAnimation(opacity);
      scale.value = 1;
      opacity.value = 1;
      return;
    }
    opacity.value = withTiming(1, { duration: 220, easing: Easing.out(Easing.cubic) });
    scale.value = withTiming(1, { duration: 260, easing: Easing.out(Easing.cubic) });
    return () => {
      cancelAnimation(scale);
      cancelAnimation(opacity);
    };
  }, [opacity, reducedMotion, scale]);

  const badgeStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <View style={styles.card}>
      <View style={styles.burstStage}>
        {!reducedMotion
          ? BURST_ANGLES.map((angle) => (
              <BurstParticle key={angle} angleDeg={angle} reducedMotion={reducedMotion} />
            ))
          : null}
        <Animated.View style={[styles.ringOuter, badgeStyle]}>
          <View style={styles.ringInner}>
            <Ionicons name="checkmark" size={44} color={Colors.white} />
          </View>
        </Animated.View>
      </View>

      <StatusBadge
        label={isDemo ? TEST_OTP_BANNER_LABEL : 'VERIFIED'}
        tone={isDemo ? 'orange' : 'success'}
        iconName={isDemo ? 'flask-outline' : 'shield-checkmark'}
      />

      <Text style={styles.heading}>Phone Number Verified!</Text>
      <Text style={styles.phone}>{maskPhoneNumber(phone)}</Text>
      <Text style={styles.desc}>
        {isDemo
          ? 'Test OTP accepted. Real phone ownership is not verified until live SMS OTP is connected.'
          : 'Your mobile number has been successfully verified.'}
      </Text>

      <View style={styles.action}>
        <AppButton
          label={continueLabel}
          onPress={onContinue}
          rightIcon={<Ionicons name="arrow-forward" size={18} color={Colors.white} />}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xxl,
    padding: Spacing.xxl,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    gap: Spacing.md,
    ...Shadows.card,
  },
  burstStage: {
    width: 140,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  particle: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  ringOuter: {
    width: 104,
    height: 104,
    borderRadius: 52,
    backgroundColor: Colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringInner: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.subtle,
  },
  heading: {
    ...Typography.title,
    color: Colors.mainText,
    textAlign: 'center',
  },
  phone: {
    ...Typography.heading,
    color: Colors.deepPurple,
    letterSpacing: 0.6,
  },
  desc: {
    ...Typography.body,
    color: Colors.secondaryText,
    textAlign: 'center',
    maxWidth: 290,
  },
  action: {
    width: '100%',
    marginTop: Spacing.sm,
  },
});
