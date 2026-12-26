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

import { AppButton, AppCard, AppInput, AppModal, DevModeBanner, GoogleAuthButton } from '@/components';
import { BrandAssets } from '@/constants/assets';
import { ENV_CONFIG, isGoogleSignInReady, isSupabaseConfigured } from '@/constants/config';
import { ROUTES } from '@/constants/routes';
import { useApp } from '@/contexts/AppContext';
import {
  sendPasswordResetEmail,
  signInWithEmail,
  signInWithGoogleOAuth,
} from '@/services/authService';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';
import { validateEmail, validatePassword } from '@/utils/validation';

export default function SignInScreen() {
  const { startDemoSession, refreshLiveProfile } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetError, setResetError] = useState<string | undefined>();
  const [resetSuccess, setResetSuccess] = useState<string | undefined>();
  const [resetLoading, setResetLoading] = useState(false);

  const handleSignIn = async () => {
    setFormError(undefined);
    const eCheck = validateEmail(email);
    const pCheck = validatePassword(password, false);
    setEmailError(eCheck.error);
    setPasswordError(pCheck.error);

    if (!eCheck.valid || !pCheck.valid) return;

    setSubmitting(true);
    try {
      const result = await signInWithEmail(email, password);
      if (!result.ok || !result.data) {
        setFormError(result.error ?? 'Unable to sign in.');
        return;
      }
      await refreshLiveProfile(result.data);
      router.replace(ROUTES.root);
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

  const handleDemoMode = async () => {
    setFormError(undefined);
    setDemoLoading(true);
    try {
      await startDemoSession('Demo Traveller / Sender', 'demo@parcelkaro.local');
      router.replace('/role-selection');
    } finally {
      setDemoLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    setResetError(undefined);
    setResetSuccess(undefined);
    const check = validateEmail(resetEmail);
    if (!check.valid) {
      setResetError(check.error);
      return;
    }

    setResetLoading(true);
    try {
      const res = await sendPasswordResetEmail(resetEmail);
      if (!res.ok) {
        setResetError(res.error ?? 'Could not send reset email.');
        return;
      }
      setResetSuccess(
        'If an account exists for that email, a password reset link has been sent.',
      );
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.topMeta}>
            {__DEV__ ? <DevModeBanner modeLabel="Development Build · Fast Refresh" /> : null}
          </View>

          <View style={styles.brandBlock}>
            <Image
              source={BrandAssets.logo}
              style={styles.logo}
              resizeMode="contain"
              accessibilityLabel="Parcelkaro logo"
            />
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>
              Sign in to send parcels or carry items along your route.
            </Text>
          </View>

          {!isSupabaseConfigured ? (
            <View style={styles.configNotice}>
              <Ionicons name="information-circle-outline" size={18} color="#92400E" />
              <Text style={styles.configNoticeText}>
                Live Supabase keys are not set in <Text style={styles.mono}>.env</Text> yet. Live
                email login is disabled until connected—you can explore the flow using Demo Mode
                below.
              </Text>
            </View>
          ) : null}

          <AppCard style={styles.card}>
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
              placeholder="Enter your password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (passwordError) setPasswordError(undefined);
              }}
              error={passwordError}
              isPassword
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="password"
              leftIconName="lock-closed-outline"
            />

            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => {
                setResetEmail(email);
                setResetError(undefined);
                setResetSuccess(undefined);
                setResetOpen(true);
              }}
              style={styles.forgotLink}
            >
              <Text style={styles.forgotText}>Forgot password?</Text>
            </Pressable>

            {formError ? (
              <View style={styles.errorBanner} accessibilityRole="alert">
                <Ionicons name="alert-circle" size={18} color={Colors.error} />
                <Text style={styles.errorBannerText}>{formError}</Text>
              </View>
            ) : null}

            <AppButton
              label="Continue with Email"
              onPress={() => void handleSignIn()}
              loading={submitting}
              disabled={googleLoading || demoLoading}
              testID="signin-email-button"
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
                disabled={submitting || demoLoading}
                pendingConfig={!isGoogleSignInReady}
              />
            </View>

            <View style={styles.signupPrompt}>
              <Text style={styles.signupPromptText}>New to Parcelkaro?</Text>
              <Pressable
                accessibilityRole="button"
                hitSlop={8}
                onPress={() => router.push('/auth/signup')}
              >
                <Text style={styles.signupLink}>Create Account</Text>
              </Pressable>
            </View>
          </AppCard>

          {ENV_CONFIG.enableDemoMode ? (
            <View style={styles.demoCard}>
              <View style={styles.demoHeader}>
                <Ionicons name="flask-outline" size={18} color="#B45309" />
                <Text style={styles.demoTitle}>Demo Mode (Local Simulation)</Text>
              </View>
              <Text style={styles.demoDesc}>
                Try Role Selection without a live Supabase account. Demo state is stored locally
                and stays completely separate from real user data.
              </Text>
              <AppButton
                label="Continue in Demo Mode"
                variant="secondary"
                size="md"
                loading={demoLoading}
                disabled={submitting || googleLoading}
                onPress={() => void handleDemoMode()}
                testID="signin-demo-button"
              />
            </View>
          ) : null}

          {!isGoogleSignInReady ? (
            <Text style={styles.oauthFootnote}>
              Google Sign-In is visible and ready — complete OAuth setup to activate live login.
            </Text>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      <AppModal
        visible={resetOpen}
        title="Reset Password"
        description="Enter your registered email address and we will send you a password reset link."
        onClose={() => setResetOpen(false)}
      >
        <AppInput
          label="Email Address"
          placeholder="you@example.com"
          value={resetEmail}
          onChangeText={(text) => {
            setResetEmail(text);
            if (resetError) setResetError(undefined);
          }}
          error={resetError}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          leftIconName="mail-outline"
        />
        {resetSuccess ? (
          <View style={styles.successBanner}>
            <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
            <Text style={styles.successBannerText}>{resetSuccess}</Text>
          </View>
        ) : null}
        <AppButton
          label="Send Reset Link"
          onPress={() => void handlePasswordReset()}
          loading={resetLoading}
        />
      </AppModal>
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
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  topMeta: {
    minHeight: 28,
    marginBottom: Spacing.sm,
  },
  brandBlock: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  logo: {
    width: 82,
    height: 82,
    marginBottom: Spacing.md,
  },
  title: {
    ...Typography.display,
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
  configNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    backgroundColor: Colors.warningSoft,
    borderWidth: 1,
    borderColor: '#F6D38A',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  configNoticeText: {
    flex: 1,
    ...Typography.caption,
    color: '#92400E',
  },
  mono: {
    fontWeight: '700',
  },
  card: {
    marginBottom: Spacing.lg,
  },
  forgotLink: {
    alignSelf: 'flex-end',
    marginTop: -Spacing.sm,
    marginBottom: Spacing.lg,
  },
  forgotText: {
    ...Typography.label,
    color: Colors.primaryPurple,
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
  successBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    backgroundColor: Colors.successSoft,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  successBannerText: {
    flex: 1,
    ...Typography.caption,
    color: '#166534',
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
  signupPrompt: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.xl,
  },
  signupPromptText: {
    ...Typography.body,
    color: Colors.secondaryText,
  },
  signupLink: {
    ...Typography.bodyMedium,
    color: Colors.primaryPurple,
    fontWeight: '700',
  },
  demoCard: {
    backgroundColor: Colors.orangeSoft,
    borderWidth: 1,
    borderColor: '#FFD69E',
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  demoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  demoTitle: {
    ...Typography.label,
    color: '#92400E',
  },
  demoDesc: {
    ...Typography.caption,
    color: '#78350F',
    marginBottom: Spacing.xs,
  },
  oauthFootnote: {
    ...Typography.caption,
    color: Colors.mutedText,
    textAlign: 'center',
    marginTop: Spacing.lg,
  },
});
