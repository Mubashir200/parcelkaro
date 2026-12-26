import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton, AppCard, AppHeader, AppInput, GoogleAuthButton } from '@/components';
import { BrandAssets } from '@/constants/assets';
import { isGoogleSignInReady } from '@/constants/config';
import { ROUTES } from '@/constants/routes';
import { useApp } from '@/contexts/AppContext';
import { signInWithGoogleOAuth, signUpWithEmail } from '@/services/authService';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';
import {
  getPasswordChecks,
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validatePassword,
} from '@/utils/validation';

function PasswordRule({ met, label }: { met: boolean; label: string }) {
  return (
    <View style={styles.ruleItem}>
      <Ionicons
        name={met ? 'checkmark-circle' : 'ellipse-outline'}
        size={14}
        color={met ? Colors.success : Colors.mutedText}
      />
      <Text style={[styles.ruleText, met && styles.ruleTextMet]}>{label}</Text>
    </View>
  );
}

export default function SignUpScreen() {
  const { refreshLiveProfile } = useApp();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [nameError, setNameError] = useState<string | undefined>();
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [confirmError, setConfirmError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [confirmationMessage, setConfirmationMessage] = useState<string | undefined>();

  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const checks = getPasswordChecks(password);

  const handleSignUp = async () => {
    setFormError(undefined);
    setConfirmationMessage(undefined);

    const nCheck = validateFullName(fullName);
    const eCheck = validateEmail(email);
    const pCheck = validatePassword(password, true);
    const cCheck = validateConfirmPassword(password, confirmPassword);

    setNameError(nCheck.error);
    setEmailError(eCheck.error);
    setPasswordError(pCheck.error);
    setConfirmError(cCheck.error);

    if (!nCheck.valid || !eCheck.valid || !pCheck.valid || !cCheck.valid) return;

    setSubmitting(true);
    try {
      const result = await signUpWithEmail(fullName, email, password);
      if (!result.ok) {
        setFormError(result.error ?? 'Could not create your account.');
        return;
      }

      if (result.requiresEmailConfirmation || !result.data) {
        setConfirmationMessage(
          `We sent a confirmation link to ${email.trim().toLowerCase()}. Open it on this device to verify your account via parcelkaro://auth/callback, then sign in.`,
        );
        return;
      }

      await refreshLiveProfile(result.data);
      router.replace('/role-selection');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (googleLoading) return;
    setFormError(undefined);
    if (!isGoogleSignInReady) {
      setFormError(
        'Google Sign-In setup is pending. Please configure Google OAuth credentials to use this feature.',
      );
      return;
    }
    setGoogleLoading(true);
    try {
      const result = await signInWithGoogleOAuth();
      if (!result.ok || !result.data) {
        setFormError(result.error ?? 'Google Sign-In did not complete.');
        return;
      }
      await refreshLiveProfile(result.data);
      router.replace(ROUTES.root);
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <AppHeader
        title="Create Account"
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/auth'))}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerBlock}>
            <Image
              source={BrandAssets.logo}
              style={styles.logo}
              resizeMode="contain"
              accessibilityLabel="Parcelkaro logo"
            />
            <Text style={styles.title}>Join Parcelkaro</Text>
            <Text style={styles.subtitle}>
              Create your account to start sending parcels or carrying items safely.
            </Text>
          </View>

          {confirmationMessage ? (
            <AppCard style={styles.confirmationCard}>
              <View style={styles.confirmIcon}>
                <Ionicons name="mail-open-outline" size={32} color={Colors.success} />
              </View>
              <Text style={styles.confirmTitle}>Verify your email</Text>
              <Text style={styles.confirmText}>{confirmationMessage}</Text>
              <AppButton
                label="Back to Sign In"
                onPress={() => router.replace('/auth')}
              />
            </AppCard>
          ) : (
            <AppCard>
              <AppInput
                label="Full Name"
                placeholder="Enter your full name"
                value={fullName}
                onChangeText={(text) => {
                  setFullName(text);
                  if (nameError) setNameError(undefined);
                }}
                error={nameError}
                autoCapitalize="words"
                autoComplete="name"
                leftIconName="person-outline"
              />

              <AppInput
                label="Email Address"
                placeholder="you@example.com"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (emailError) setEmailError(undefined);
                }}
                error={emailError}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                leftIconName="mail-outline"
              />

              <AppInput
                label="Password"
                placeholder="At least 8 characters"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (passwordError) setPasswordError(undefined);
                }}
                error={passwordError}
                isPassword
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                leftIconName="lock-closed-outline"
              />

              <View style={styles.rulesRow}>
                <PasswordRule met={checks.minLength} label="8+ chars" />
                <PasswordRule met={checks.hasLetter} label="1 letter" />
                <PasswordRule met={checks.hasNumber} label="1 number" />
              </View>

              <AppInput
                label="Confirm Password"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  if (confirmError) setConfirmError(undefined);
                }}
                error={confirmError}
                isPassword
                autoCapitalize="none"
                autoCorrect={false}
                leftIconName="shield-checkmark-outline"
              />

              {formError ? (
                <View style={styles.errorBanner} accessibilityRole="alert">
                  <Ionicons name="alert-circle" size={18} color={Colors.error} />
                  <Text style={styles.errorBannerText}>{formError}</Text>
                </View>
              ) : null}

              <AppButton
                label="Create Account"
                onPress={() => void handleSignUp()}
                loading={submitting}
                disabled={googleLoading}
                testID="signup-submit-button"
              />

              <View style={styles.googleSection}>
                <View style={styles.dividerRow}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>or</Text>
                  <View style={styles.dividerLine} />
                </View>
                <GoogleAuthButton
                  onPress={() => void handleGoogleSignIn()}
                  loading={googleLoading}
                  disabled={submitting}
                  pendingConfig={!isGoogleSignInReady}
                />
              </View>

              <View style={styles.loginPrompt}>
                <Text style={styles.loginPromptText}>Already have an account?</Text>
                <Pressable
                  accessibilityRole="button"
                  hitSlop={8}
                  onPress={() => router.replace('/auth')}
                >
                  <Text style={styles.loginLink}>Log In</Text>
                </Pressable>
              </View>
            </AppCard>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xxl,
  },
  headerBlock: {
    alignItems: 'center',
    marginTop: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  logo: {
    width: 68,
    height: 68,
    marginBottom: Spacing.sm,
  },
  title: {
    ...Typography.title,
    color: Colors.mainText,
    textAlign: 'center',
  },
  subtitle: {
    ...Typography.body,
    color: Colors.secondaryText,
    textAlign: 'center',
    marginTop: Spacing.xs,
    maxWidth: 300,
  },
  rulesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    marginTop: -Spacing.sm,
    marginBottom: Spacing.lg,
  },
  ruleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ruleText: {
    ...Typography.caption,
    color: Colors.mutedText,
  },
  ruleTextMet: {
    color: '#15803D',
    fontWeight: '600',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    backgroundColor: Colors.errorSoft,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  errorBannerText: {
    flex: 1,
    ...Typography.caption,
    color: Colors.error,
  },
  googleSection: {
    marginTop: Spacing.lg,
    gap: Spacing.md,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  dividerText: {
    ...Typography.caption,
    color: Colors.mutedText,
  },
  loginPrompt: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.xl,
  },
  loginPromptText: {
    ...Typography.body,
    color: Colors.secondaryText,
  },
  loginLink: {
    ...Typography.bodyMedium,
    color: Colors.primaryPurple,
    fontWeight: '700',
  },
  confirmationCard: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  confirmIcon: {
    width: 68,
    height: 68,
    borderRadius: Radius.pill,
    backgroundColor: Colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmTitle: {
    ...Typography.heading,
    color: Colors.mainText,
  },
  confirmText: {
    ...Typography.body,
    color: Colors.secondaryText,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
});
