import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { StatusBadge } from '@/components/StatusBadge';
import { PARCEL_STATUS_META } from '@/constants/domain';
import { formatINR } from '@/services/pricingService';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import type { Delivery, Parcel } from '@/types/models';

interface DeliveryCardProps {
  delivery: Delivery;
  parcel?: Parcel;
  onPress: () => void;
}

export const DeliveryCard = React.memo(function DeliveryCard({ delivery, parcel, onPress }: DeliveryCardProps) {
  const meta = PARCEL_STATUS_META[delivery.status];

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.topRow}>
        <Text style={styles.ref}>{delivery.parcelReference}</Text>
        <View style={styles.badges}>
          {delivery.isDemo ? <StatusBadge label="DEMO" tone="orange" /> : null}
          <StatusBadge label={meta.label} tone={meta.tone} />
        </View>
      </View>

      {parcel ? (
        <View style={styles.route}>
          <Text numberOfLines={1} style={styles.city}>
            {parcel.pickupAddress.city}
          </Text>
          <Ionicons name="arrow-forward" size={16} color={Colors.primaryPurple} />
          <Text numberOfLines={1} style={styles.city}>
            {parcel.destinationAddress.city}
          </Text>
        </View>
      ) : null}

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${Math.min(100, Math.max(8, delivery.transitProgressPct))}%` }]} />
      </View>

      <View style={styles.footer}>
        <Text style={styles.earnLabel}>Demo Earnings: {formatINR(delivery.earningsAmount)}</Text>
        <View style={styles.cta}>
          <Text style={styles.ctaText}>
            {delivery.status === 'delivered' ? 'View Summary' : 'Manage Step'}
          </Text>
          <Ionicons name="chevron-forward" size={16} color={Colors.primaryPurple} />
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    borderWidth: 1.5,
    borderColor: Colors.border,
    gap: Spacing.sm,
    ...Shadows.card,
  },
  pressed: {
    opacity: 0.92,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  ref: {
    ...Typography.label,
    color: Colors.deepPurple,
  },
  badges: {
    flexDirection: 'row',
    gap: 6,
  },
  route: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  city: {
    ...Typography.heading,
    color: Colors.mainText,
    flexShrink: 1,
  },
  progressTrack: {
    height: 6,
    borderRadius: Radius.pill,
    backgroundColor: Colors.lightLavender,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primaryPurple,
    borderRadius: Radius.pill,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.xs,
  },
  earnLabel: {
    ...Typography.caption,
    color: Colors.secondaryText,
    fontWeight: '600',
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  ctaText: {
    ...Typography.label,
    color: Colors.primaryPurple,
  },
});
