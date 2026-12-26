import React, { useRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

interface OtpInputProps {
  value: string;
  onChange: (next: string) => void;
  length?: number;
  error?: string;
}

export function OtpInput({ value, onChange, length = 6, error }: OtpInputProps) {
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const digits = value.replace(/\D/g, '').slice(0, length);

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Enter ${length}-digit OTP code`}
        onPress={() => inputRef.current?.focus()}
        style={styles.row}
      >
        {Array.from({ length }).map((_, idx) => {
          const char = digits[idx] ?? '';
          const isActive = idx === digits.length || (idx === length - 1 && digits.length === length);
          return (
            <View
              key={idx}
              style={[
                styles.box,
                isActive && styles.boxActive,
                char && styles.boxFilled,
                Boolean(error) && styles.boxError,
              ]}
            >
              <Text style={styles.digit}>{char}</Text>
            </View>
          );
        })}
      </Pressable>

      <TextInput
        ref={inputRef}
        value={digits}
        onChangeText={(txt) => onChange(txt.replace(/\D/g, '').slice(0, length))}
        keyboardType="number-pad"
        maxLength={length}
        textContentType="oneTimeCode"
        autoComplete="sms-otp"
        style={styles.hiddenInput}
      />

      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.sm,
    width: '100%',
  },
  box: {
    flex: 1,
    maxWidth: 48,
    height: 54,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxActive: {
    borderColor: Colors.primaryPurple,
    backgroundColor: '#FAF8FF',
  },
  boxFilled: {
    borderColor: Colors.deepPurple,
  },
  boxError: {
    borderColor: Colors.error,
  },
  digit: {
    ...Typography.title,
    color: Colors.mainText,
  },
  hiddenInput: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
  error: {
    ...Typography.caption,
    color: Colors.error,
    marginTop: Spacing.sm,
    textAlign: 'center',
  },
});
