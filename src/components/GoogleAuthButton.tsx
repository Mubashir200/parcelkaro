import React from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { BrandAssets } from '@/constants/assets';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

interface GoogleAuthButtonProps {
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  pendingConfig?: boolean;
}

export function GoogleAuthButton({
  onPress,
  loading = false,
  disabled = false,
  pendingConfig = false,
}: GoogleAuthButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Continue with Google"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
      ]}
      testID="google-auth-button"
    >
      {loading ? (
        <ActivityIndicator size="small" color={Colors.primaryPurple} />
      ) : (
        <View style={styles.content}>
          <Image
            source={BrandAssets.googleLogo}
            style={styles.googleIcon}
            resizeMode="contain"
            accessibilityIgnoresInvertColors
          />
          <Text style={styles.label}>Continue with Google</Text>
          {pendingConfig ? <Text style={styles.pendingTag}>Setup</Text> : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: Radius.lg,
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
    width: '100%',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },
  disabled: {
    opacity: 0.6,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  googleIcon: {
    width: 22,
    height: 22,
  },
  label: {
    ...Typography.subheading,
    color: Colors.mainText,
    fontWeight: '600',
  },
  pendingTag: {
    ...Typography.micro,
    color: '#B45309',
    backgroundColor: Colors.orangeSoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radius.sm,
  },
});
