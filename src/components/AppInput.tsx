import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import Animated, { FadeIn } from 'react-native-reanimated';

import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

interface AppInputProps extends TextInputProps {
  label: string;
  error?: string;
  helperText?: string;
  valid?: boolean;
  leftIconName?: React.ComponentProps<typeof Ionicons>['name'];
  isPassword?: boolean;
}

export function AppInput({
  label,
  error,
  helperText,
  valid = false,
  leftIconName,
  isPassword = false,
  style,
  onFocus,
  onBlur,
  ...rest
}: AppInputProps) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(isPassword);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.inputWrapper,
          focused && styles.inputFocused,
          Boolean(error) && styles.inputError,
        ]}
      >
        {leftIconName ? (
          <Ionicons
            name={leftIconName}
            size={20}
            color={error ? Colors.error : focused ? Colors.primaryPurple : Colors.mutedText}
            style={styles.leftIcon}
          />
        ) : null}
        <TextInput
          placeholderTextColor={Colors.mutedText}
          secureTextEntry={isPassword ? hidden : rest.secureTextEntry}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[styles.input, style]}
          {...rest}
        />
        {valid && !error && !isPassword ? (
          <Ionicons
            name="checkmark-circle"
            size={18}
            color={Colors.success}
            style={styles.validIcon}
          />
        ) : null}
        {isPassword ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            hitSlop={10}
            onPress={() => setHidden((prev) => !prev)}
            style={styles.eyeButton}
          >
            <Ionicons
              name={hidden ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color={Colors.secondaryText}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Animated.Text
          entering={FadeIn.duration(180)}
          accessibilityRole="alert"
          style={styles.errorText}
        >
          {error}
        </Animated.Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: Spacing.lg,
  },
  label: {
    ...Typography.label,
    color: Colors.mainText,
    marginBottom: Spacing.sm,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    minHeight: 52,
    paddingHorizontal: Spacing.md,
  },
  inputFocused: {
    borderColor: Colors.primaryPurple,
    backgroundColor: Colors.white,
  },
  inputError: {
    borderColor: Colors.error,
  },
  leftIcon: {
    marginRight: Spacing.sm,
  },
  validIcon: {
    marginLeft: Spacing.xs,
  },
  input: {
    flex: 1,
    ...Typography.body,
    color: Colors.mainText,
    paddingVertical: Spacing.sm,
  },
  eyeButton: {
    paddingLeft: Spacing.sm,
  },
  errorText: {
    ...Typography.caption,
    color: Colors.error,
    marginTop: Spacing.xs,
  },
  helperText: {
    ...Typography.caption,
    color: Colors.secondaryText,
    marginTop: Spacing.xs,
  },
});
