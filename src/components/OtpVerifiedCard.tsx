import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { AppButton } from '@/components/AppButton';
import { StatusBadge } from '@/components/StatusBadge';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';

export function maskPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return '+91 ••••';
  return `+91 ${'•'.repeat(Math.max(0, digits.length - 4))}${digits.slice(-4)}`;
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
  const scale = useSharedValue(0.4);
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
    opacity.value = withTiming(1, { duration: 260 });
    scale.value = withSpring(1, { damping: 12, stiffness: 180 });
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
      <Animated.View style={[styles.ringOuter, badgeStyle]}>
        <View style={styles.ringInner}>
          <Ionicons name="checkmark" size={44} color={Colors.white} />
        </View>
      </Animated.View>

      <StatusBadge
        label={isDemo ? 'DEMO VERIFICATION — NO REAL SMS' : 'VERIFIED'}
        tone={isDemo ? 'orange' : 'success'}
        iconName={isDemo ? 'flask-outline' : 'shield-checkmark'}
      />

      <Text style={styles.heading}>Phone Number Verified!</Text>
      <Text style={styles.phone}>{maskPhoneNumber(phone)}</Text>
      <Text style={styles.desc}>
        Your mobile number has been successfully verified.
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
  ringOuter: {
    width: 108,
    height: 108,
    borderRadius: 54,
    backgroundColor: Colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  ringInner: {
    width: 78,
    height: 78,
    borderRadius: 39,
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
    maxWidth: 280,
  },
  action: {
    width: '100%',
    marginTop: Spacing.sm,
  },
});
