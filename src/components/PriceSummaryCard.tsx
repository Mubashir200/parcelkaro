import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { StatusBadge } from '@/components/StatusBadge';
import { formatINR } from '@/services/pricingService';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';
import type { PriceBreakdown } from '@/types/models';

interface PriceSummaryCardProps {
  price: PriceBreakdown;
  showTravellerPayout?: boolean;
}

function Row({ label, value, bold = false }: { label: string; value: string; bold?: boolean }) {
  return (
    <View style={styles.row}>
      <Text style={[styles.label, bold && styles.boldText]}>{label}</Text>
      <Text style={[styles.value, bold && styles.boldTotal]}>{value}</Text>
    </View>
  );
}

export function PriceSummaryCard({ price, showTravellerPayout = false }: PriceSummaryCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.heading}>Estimated Price Breakdown</Text>
        <StatusBadge
          label={price.isIndicative ? 'DEMO ESTIMATE' : 'ESTIMATE'}
          tone="orange"
        />
      </View>

      <Row label="Base Fare" value={formatINR(price.baseFare)} />
      <Row label={`Distance (~${price.distanceKm} km)`} value={formatINR(price.distanceCharge)} />
      <Row label="Weight Charge" value={formatINR(price.weightCharge)} />
      {price.fragileFee > 0 ? (
        <Row label="Fragile Handling" value={formatINR(price.fragileFee)} />
      ) : null}
      <Row label="Platform Fee" value={formatINR(price.platformFee)} />
      <Row label="Estimated GST" value={formatINR(price.gstEstimate)} />

      <View style={styles.divider} />
      <Row label="Indicative Total" value={formatINR(price.total)} bold />

      {showTravellerPayout ? (
        <Row label="Est. Traveller Payout (Demo)" value={formatINR(price.travellerPayout)} />
      ) : null}

      <Text style={styles.note}>
        Indicative pricing only in Demo Mode. No real payment is charged.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  heading: {
    ...Typography.subheading,
    color: Colors.mainText,
    flexShrink: 1,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  value: {
    ...Typography.label,
    color: Colors.mainText,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: Spacing.xs,
  },
  boldText: {
    ...Typography.subheading,
    color: Colors.mainText,
    fontWeight: '700',
  },
  boldTotal: {
    ...Typography.heading,
    color: Colors.primaryPurple,
  },
  note: {
    ...Typography.micro,
    color: Colors.mutedText,
    marginTop: Spacing.xs,
    fontWeight: '500',
  },
});
