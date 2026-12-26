import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppCard, EmptyState, StatusBadge } from '@/components';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import { formatINR } from '@/services/pricingService';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

export default function TravellerEarningsScreen() {
  const { store, backendStatus } = useParcelkaroData();
  const liveReady = backendStatus === 'live_connected';

  const completed = liveReady ? store.deliveries.filter((d) => d.status === 'delivered') : [];
  const pending = liveReady
    ? store.deliveries.filter((d) => d.status !== 'delivered' && d.status !== 'cancelled')
    : [];

  const totalEarned = completed.reduce((s, d) => s + d.earningsAmount, 0);
  const pendingEarned = pending.reduce((s, d) => s + d.earningsAmount, 0);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Earnings</Text>
        <StatusBadge
          label="Payout integration pending"
          tone="warning"
          iconName="time-outline"
        />

        <View style={styles.cardRow}>
          <View style={styles.metricPrimary}>
            <Text style={styles.metricLabelLight}>Total Completed</Text>
            <Text style={styles.metricValueLight}>{formatINR(totalEarned)}</Text>
            <Text style={styles.metricSubLight}>{completed.length} completed</Text>
          </View>
          <View style={styles.metricSecondary}>
            <Text style={styles.metricLabel}>Pending</Text>
            <Text style={styles.metricValue}>{formatINR(pendingEarned)}</Text>
            <Text style={styles.metricSub}>{pending.length} active</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Delivery Activity</Text>

        {!liveReady || store.deliveries.length === 0 ? (
          <AppCard>
            <EmptyState
              iconName="wallet-outline"
              title="No completed deliveries yet"
              description="No completed deliveries yet. Earnings and payouts will appear once live deliveries and payment settlement are active."
            />
          </AppCard>
        ) : (
          <AppCard style={styles.listCard}>
            {store.deliveries.map((dlv, idx) => (
              <View key={dlv.id} style={[styles.row, idx > 0 && styles.borderTop]}>
                <View style={styles.rowCopy}>
                  <Text style={styles.ref}>{dlv.parcelReference}</Text>
                  <Text style={styles.meta}>
                    {new Date(dlv.updatedAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                    })}
                  </Text>
                </View>
                <View style={styles.rowRight}>
                  <Text style={styles.amount}>{formatINR(dlv.earningsAmount)}</Text>
                  <StatusBadge
                    label={dlv.status === 'delivered' ? 'Delivered' : 'In Progress'}
                    tone={dlv.status === 'delivered' ? 'success' : 'warning'}
                  />
                </View>
              </View>
            ))}
          </AppCard>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, gap: Spacing.lg, paddingBottom: Spacing.xxxl },
  title: { ...Typography.display, color: Colors.mainText },
  cardRow: { flexDirection: 'row', gap: Spacing.md },
  metricPrimary: { flex: 1, backgroundColor: Colors.deepPurple, borderRadius: Radius.xl, padding: Spacing.lg, gap: 4 },
  metricSecondary: { flex: 1, backgroundColor: Colors.white, borderRadius: Radius.xl, padding: Spacing.lg, borderWidth: 1.5, borderColor: Colors.border, gap: 4 },
  metricLabelLight: { ...Typography.caption, color: '#DDD6FE' },
  metricValueLight: { ...Typography.display, color: Colors.white },
  metricSubLight: { ...Typography.micro, color: '#C4B5FD' },
  metricLabel: { ...Typography.caption, color: Colors.secondaryText },
  metricValue: { ...Typography.display, color: Colors.mainText },
  metricSub: { ...Typography.micro, color: Colors.mutedText },
  sectionTitle: { ...Typography.subheading, color: Colors.mainText },
  listCard: { paddingVertical: Spacing.xs },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.md },
  borderTop: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Colors.border },
  rowCopy: { gap: 2 },
  rowRight: { alignItems: 'flex-end', gap: 4 },
  ref: { ...Typography.label, color: Colors.mainText },
  meta: { ...Typography.micro, color: Colors.mutedText },
  amount: { ...Typography.subheading, color: Colors.primaryPurple, fontWeight: '700' },
});
