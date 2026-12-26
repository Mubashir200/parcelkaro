import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppCard, AppHeader } from '@/components';
import { DEMO_OTP_CODE, PROHIBITED_ITEMS } from '@/constants/domain';
import { Colors, Spacing, Typography } from '@/theme/tokens';

const FAQS = [
  {
    q: 'Which features are real vs simulated right now?',
    a: 'Email/password auth (Supabase), camera/gallery picking, foreground GPS permissions, and local persistence are real. OTP verification (123456), Traveller KYC, parcel matching, route tracking movement, payments, and earnings are clearly labelled local Demo simulations.',
  },
  {
    q: 'Does Demo Mode write to my Supabase database?',
    a: 'No. Demo Mode stores all sample profiles, parcels, trips, deliveries, notifications, and receipts locally in AsyncStorage only.',
  },
  {
    q: 'Can I switch between Sender and Traveller?',
    a: 'Yes! Both roles store completely separate profiles and onboarding progress so switching never deletes your entered details.',
  },
] as const;

export default function SupportScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <AppHeader title="Help, Terms & Privacy" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <AppCard style={styles.gapSm}>
          <Text style={styles.heading}>Demo Test OTP</Text>
          <Text style={styles.body}>
            Use <Text style={styles.bold}>{DEMO_OTP_CODE}</Text> for Sender phone verification,
            Traveller phone verification, Pickup OTP, and Delivery OTP in Demo Mode.
          </Text>
        </AppCard>

        <AppCard style={styles.gapSm}>
          <Text style={styles.heading}>Frequently Asked Questions</Text>
          {FAQS.map((item) => (
            <View key={item.q} style={styles.faqItem}>
              <Text style={styles.q}>{item.q}</Text>
              <Text style={styles.body}>{item.a}</Text>
            </View>
          ))}
        </AppCard>

        <AppCard style={styles.gapSm}>
          <Text style={styles.heading}>Prohibited Parcel Goods</Text>
          {PROHIBITED_ITEMS.map((item) => (
            <Text key={item} style={styles.body}>• {item}</Text>
          ))}
        </AppCard>

        <AppCard style={styles.gapSm}>
          <Text style={styles.heading}>Privacy & Security Summary</Text>
          <Text style={styles.body}>
            Parcelkaro requests camera, gallery, and foreground location permissions only when you
            enter features that need them. Never enter real Aadhaar, PAN, passport, or card numbers
            inside Demo Mode.
          </Text>
        </AppCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, gap: Spacing.lg, paddingBottom: Spacing.xxl },
  gapSm: { gap: Spacing.sm },
  heading: { ...Typography.subheading, color: Colors.mainText },
  faqItem: { gap: 4, paddingTop: Spacing.xs },
  q: { ...Typography.label, color: Colors.deepPurple },
  body: { ...Typography.caption, color: Colors.secondaryText, lineHeight: 20 },
  bold: { fontWeight: '800', color: Colors.mainText },
});
