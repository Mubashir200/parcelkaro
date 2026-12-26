import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton, AppCard, AppHeader, AppInput, StatusBadge } from '@/components';
import { BrandAssets } from '@/constants/assets';
import { ROUTES } from '@/constants/routes';
import { updateLiveUserPassword } from '@/services/authService';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';
import {
  getPasswordChecks,
  validateConfirmPassword,
  validatePassword,
} from '@/utils/validation';

export default function ResetPasswordScreen() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const checks = getPasswordChecks(password);

  const handleSave = async () => {
    setError(undefined);
    const pCheck = validatePassword(password, true);
    if (!pCheck.valid) return setError(pCheck.error);
    const cCheck = validateConfirmPassword(password, confirmPassword);
    if (!cCheck.valid) return setError(cCheck.error);

    setSubmitting(true);
    try {
      const res = await updateLiveUserPassword(password);
      if (!res.ok) {
        setError(res.error ?? 'Could not update your password. The link may have expired.');
        return;
      }
      setDone(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <AppHeader title="Set New Password" onBack={() => router.replace(ROUTES.auth)} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.brand}>
            <Image source={BrandAssets.logo} style={styles.logo} resizeMode="contain" />
            <Text style={styles.title}>Create a new password</Text>
            <Text style={styles.subtitle}>
              Choose a strong password for your Parcelkaro account.
            </Text>
          </View>

          {done ? (
            <AppCard style={styles.doneCard}>
              <StatusBadge label="PASSWORD UPDATED" tone="success" iconName="checkmark-circle" />
              <Text style={styles.subtitle}>
                Your password has been updated securely. You can continue using Parcelkaro.
              </Text>
              <AppButton
                label="Continue to Parcelkaro"
                onPress={() => router.replace(ROUTES.root)}
              />
            </AppCard>
          ) : (
            <AppCard>
              <AppInput
                label="New Password"
                placeholder="At least 8 characters"
                value={password}
                onChangeText={setPassword}
                isPassword
                autoCapitalize="none"
                leftIconName="lock-closed-outline"
              />
              <View style={styles.rulesRow}>
                <Text style={[styles.rule, checks.minLength && styles.ruleMet]}>
                  {checks.minLength ? '✓' : '○'} 8+ chars
                </Text>
                <Text style={[styles.rule, checks.hasLetter && styles.ruleMet]}>
                  {checks.hasLetter ? '✓' : '○'} 1 letter
                </Text>
                <Text style={[styles.rule, checks.hasNumber && styles.ruleMet]}>
                  {checks.hasNumber ? '✓' : '○'} 1 number
                </Text>
              </View>
              <AppInput
                label="Confirm New Password"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                isPassword
                autoCapitalize="none"
                leftIconName="shield-checkmark-outline"
              />
              {error ? (
                <View style={styles.errorBox}>
                  <Ionicons name="alert-circle" size={18} color={Colors.error} />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}
              <AppButton
                label="Save New Password"
                loading={submitting}
                onPress={() => void handleSave()}
              />
            </AppCard>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, padding: Spacing.xl, gap: Spacing.lg },
  brand: { alignItems: 'center', gap: Spacing.xs },
  logo: { width: 68, height: 68, marginBottom: Spacing.xs },
  title: { ...Typography.title, color: Colors.mainText, textAlign: 'center' },
  subtitle: { ...Typography.body, color: Colors.secondaryText, textAlign: 'center' },
  rulesRow: { flexDirection: 'row', gap: Spacing.md, marginTop: -Spacing.sm, marginBottom: Spacing.lg },
  rule: { ...Typography.caption, color: Colors.mutedText },
  ruleMet: { color: Colors.success, fontWeight: '700' },
  errorBox: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.errorSoft, padding: Spacing.md, borderRadius: Radius.md, marginBottom: Spacing.lg },
  errorText: { flex: 1, ...Typography.caption, color: Colors.error },
  doneCard: { alignItems: 'center', gap: Spacing.md },
});
