import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppCard, AppHeader } from '@/components';
import { PROHIBITED_ITEMS } from '@/constants/domain';
import { Colors, Spacing, Typography } from '@/theme/tokens';

const FAQS = [
  {
    q: 'Which features are live right now?',
    a: 'Supabase Email/Password authentication, Google OAuth (PKCE), password recovery, camera/gallery picking, foreground location permission, and profile avatar storage are integrated. Live SMS OTP, real KYC verification, database-backed parcel/trip sync (pending migrations), and real payment processing (Razorpay) are still pending final integration.',
  },
  {
    q: 'Why do I see empty parcel and trip lists?',
    a: 'Parcelkaro no longer displays fictional sample bookings, trips, or earnings. Only genuine user-created records connected to Supabase will appear here.',
  },
  {
    q: 'Can I switch between Sender and Traveller?',
    a: 'Yes. Both roles store separate setup profiles so switching never deletes your entered details.',
  },
] as const;

export default function SupportScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <AppHeader title="Help, Terms & Privacy" onBack={() => router.back()} />
      <ScrollView contentContainerStyle={styles.scroll}>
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
            enter features that need them. Real identity documents and card details should only be
            submitted once certified KYC and payment providers are live.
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
});
