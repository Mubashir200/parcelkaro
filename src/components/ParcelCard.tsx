import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { StatusBadge } from '@/components/StatusBadge';
import { PARCEL_CATEGORIES, PARCEL_STATUS_META } from '@/constants/domain';
import { formatINR } from '@/services/pricingService';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import type { Parcel } from '@/types/models';

interface ParcelCardProps {
  parcel: Parcel;
  actionLabel?: string;
  onPress: () => void;
  showEarningsInstead?: boolean;
}

export const ParcelCard = React.memo(function ParcelCard({
  parcel,
  actionLabel,
  onPress,
  showEarningsInstead = false,
}: ParcelCardProps) {
  const statusMeta = PARCEL_STATUS_META[parcel.status];
  const categoryMeta = PARCEL_CATEGORIES.find((c) => c.value === parcel.category);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.topRow}>
        <Text style={styles.reference}>{parcel.reference}</Text>
        <View style={styles.badges}>
          {parcel.isDemo ? <StatusBadge label="DEMO" tone="orange" /> : null}
          <StatusBadge label={statusMeta.label} tone={statusMeta.tone} />
        </View>
      </View>

      <View style={styles.routeRow}>
        <Text numberOfLines={1} style={styles.city}>
          {parcel.pickupAddress.city}
        </Text>
        <Ionicons name="arrow-forward" size={16} color={Colors.primaryPurple} />
        <Text numberOfLines={1} style={styles.city}>
          {parcel.destinationAddress.city}
        </Text>
      </View>

      <Text numberOfLines={2} style={styles.desc}>
        {categoryMeta?.label ?? parcel.category} · {parcel.weightKg} kg
        {parcel.fragile ? ' · Fragile' : ''}
        {parcel.description ? ` — ${parcel.description}` : ''}
      </Text>

      <View style={styles.footer}>
        <View>
          <Text style={styles.priceLabel}>
            {showEarningsInstead ? 'Sample Earnings (Demo)' : 'Indicative Fare'}
          </Text>
          <Text style={styles.price}>
            {formatINR(showEarningsInstead ? parcel.price.travellerPayout : parcel.price.total)}
          </Text>
        </View>
        <View style={styles.cta}>
          <Text style={styles.ctaText}>{actionLabel ?? 'View Details'}</Text>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  reference: {
    ...Typography.label,
    color: Colors.deepPurple,
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
  },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  city: {
    ...Typography.heading,
    color: Colors.mainText,
    flexShrink: 1,
  },
  desc: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  priceLabel: {
    ...Typography.micro,
    color: Colors.mutedText,
    fontWeight: '500',
  },
  price: {
    ...Typography.subheading,
    color: Colors.mainText,
    fontWeight: '700',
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
