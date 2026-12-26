import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AppButton,
  AppCard,
  AppHeader,
  AppModal,
  DevModeBanner,
  EmptyState,
  StatusBadge,
  ToggleRow,
} from '@/components';
import { useApp } from '@/contexts/AppContext';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import {
  PAYMENT_METHOD_OPTIONS,
  processLivePayment,
  processSimulatedPayment,
  type PaymentMethodOption,
} from '@/services/paymentService';
import { formatINR } from '@/services/pricingService';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';
import type { PaymentRecord } from '@/types/models';

export default function PaymentsScreen() {
  const { parcelId } = useLocalSearchParams<{ parcelId?: string }>();
  const { appMode } = useApp();
  const { store, recordPayment } = useParcelkaroData();
  const isDemo = appMode !== 'live';

  const targetParcel =
    (typeof parcelId === 'string'
      ? store.parcels.find((p) => p.id === parcelId)
      : undefined) ??
    store.parcels.find((p) => p.paymentStatus === 'pending_demo');

  const [method, setMethod] = useState<PaymentMethodOption>('upi_demo');
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [notice, setNotice] = useState<string | undefined>();
  const [receipt, setReceipt] = useState<PaymentRecord | null>(null);

  const handlePay = async () => {
    if (!targetParcel) return;
    setNotice(undefined);
    setProcessing(true);
    try {
      if (!isDemo) {
        const res = await processLivePayment();
        setNotice(res.error);
        return;
      }
      const res = await processSimulatedPayment({
        parcelId: targetParcel.id,
        parcelReference: targetParcel.reference,
        amount: targetParcel.price.total,
        method,
        simulateFailure,
      });
      if (res.record) {
        await recordPayment(res.record);
        setReceipt(res.record);
      }
      if (!res.ok) {
        setNotice(res.error);
      }
    } finally {
      setProcessing(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <AppHeader
        title="Payments & Receipts"
        subtitle={isDemo ? 'Simulated — No Real Charges' : 'Live Gateway Pending'}
        onBack={() => router.back()}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <DevModeBanner
          modeLabel={
            isDemo
              ? 'DEMO PAYMENTS · No Money Movement · No Card Inputs'
              : 'Live Razorpay/Gateway Not Configured'
          }
          tone="demo"
        />

        {targetParcel ? (
          <AppCard style={styles.gapMd}>
            <View style={styles.headRow}>
              <Text style={styles.cardTitle}>Checkout Summary</Text>
              <StatusBadge label="DEMO" tone="orange" />
            </View>
            <Text style={styles.muted}>
              Parcel: {targetParcel.reference} ({targetParcel.pickupAddress.city} →{' '}
              {targetParcel.destinationAddress.city})
            </Text>
            <Text style={styles.total}>{formatINR(targetParcel.price.total)}</Text>

            <View style={styles.methodList}>
              {PAYMENT_METHOD_OPTIONS.map((opt) => {
                const active = method === opt.value;
                return (
                  <Pressable
                    key={opt.value}
                    onPress={() => setMethod(opt.value)}
                    style={[styles.methodRow, active && styles.methodActive]}
                  >
                    <Ionicons
                      name={opt.icon}
                      size={20}
                      color={active ? Colors.primaryPurple : Colors.secondaryText}
                    />
                    <View style={styles.flex}>
                      <Text style={styles.methodLabel}>{opt.label}</Text>
                      <Text style={styles.muted}>{opt.subtitle}</Text>
                    </View>
                    <Ionicons
                      name={active ? 'radio-button-on' : 'radio-button-off'}
                      size={20}
                      color={active ? Colors.primaryPurple : Colors.mutedText}
                    />
                  </Pressable>
                );
              })}
            </View>

            {isDemo ? (
              <ToggleRow
                title="Simulate payment failure"
                subtitle="Toggle on to test the error state safely"
                value={simulateFailure}
                onValueChange={setSimulateFailure}
              />
            ) : null}

            {notice ? <Text style={styles.errorText}>{notice}</Text> : null}

            <AppButton
              label={
                isDemo
                  ? `Simulate Payment (${formatINR(targetParcel.price.total)})`
                  : 'Pay Online (Unavailable)'
              }
              loading={processing}
              onPress={() => void handlePay()}
            />
          </AppCard>
        ) : null}

        <Text style={styles.sectionTitle}>Payment History (Demo)</Text>
        {store.payments.length === 0 || !isDemo ? (
          <AppCard>
            <EmptyState
              iconName="receipt-outline"
              title="No payment records"
              description="Simulated payment receipts will appear here after checkout."
            />
          </AppCard>
        ) : (
          <AppCard style={styles.historyCard}>
            {store.payments.map((pay, idx) => (
              <Pressable
                key={pay.id}
                onPress={() => setReceipt(pay)}
                style={[styles.payRow, idx > 0 && styles.borderTop]}
              >
                <View style={styles.flex}>
                  <Text style={styles.methodLabel}>{pay.parcelReference}</Text>
                  <Text style={styles.muted}>
                    {pay.receiptNo} · {pay.method.replace('_', ' ')}
                  </Text>
                </View>
                <View style={styles.payRight}>
                  <Text style={styles.amount}>{formatINR(pay.amount)}</Text>
                  <StatusBadge
                    label={pay.status === 'paid_demo' ? 'Paid (Demo)' : 'Failed (Demo)'}
                    tone={pay.status === 'paid_demo' ? 'success' : 'error'}
                  />
                </View>
              </Pressable>
            ))}
          </AppCard>
        )}
      </ScrollView>

      <AppModal
        visible={Boolean(receipt)}
        title="Simulated Receipt"
        description="This receipt is for Demo Mode only. No real financial transaction occurred."
        onClose={() => setReceipt(null)}
      >
        {receipt ? (
          <View style={styles.receiptBox}>
            <Text style={styles.methodLabel}>Receipt: {receipt.receiptNo}</Text>
            <Text style={styles.muted}>Parcel: {receipt.parcelReference}</Text>
            <Text style={styles.muted}>Method: {receipt.method.replace('_', ' ')}</Text>
            <Text style={styles.total}>{formatINR(receipt.amount)}</Text>
            <StatusBadge
              label={receipt.status === 'paid_demo' ? 'SUCCESS (DEMO)' : 'FAILED (DEMO)'}
              tone={receipt.status === 'paid_demo' ? 'success' : 'error'}
            />
            <AppButton label="Close" size="md" onPress={() => setReceipt(null)} />
          </View>
        ) : null}
      </AppModal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, gap: Spacing.lg, paddingBottom: Spacing.xxl },
  flex: { flex: 1 },
  gapMd: { gap: Spacing.md },
  headRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { ...Typography.subheading, color: Colors.mainText },
  total: { ...Typography.display, color: Colors.primaryPurple },
  muted: { ...Typography.caption, color: Colors.secondaryText },
  methodList: { gap: Spacing.sm },
  methodRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, padding: Spacing.md, borderRadius: Radius.lg, borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.background },
  methodActive: { borderColor: Colors.primaryPurple, backgroundColor: '#FAF8FF' },
  methodLabel: { ...Typography.label, color: Colors.mainText },
  errorText: { ...Typography.caption, color: Colors.error, textAlign: 'center' },
  sectionTitle: { ...Typography.subheading, color: Colors.mainText },
  historyCard: { paddingVertical: Spacing.xs },
  payRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: Spacing.md, gap: Spacing.sm },
  borderTop: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Colors.border },
  payRight: { alignItems: 'flex-end', gap: 4 },
  amount: { ...Typography.subheading, color: Colors.mainText },
  receiptBox: { gap: Spacing.sm },
});
