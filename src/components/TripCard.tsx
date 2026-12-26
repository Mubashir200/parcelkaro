import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { StatusBadge } from '@/components/StatusBadge';
import { TRAVEL_MODES } from '@/constants/domain';
import { formatINR } from '@/services/pricingService';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import type { Trip } from '@/types/models';

interface TripCardProps {
  trip: Trip;
}

export const TripCard = React.memo(function TripCard({ trip }: TripCardProps) {
  const modeMeta = TRAVEL_MODES.find((m) => m.value === trip.travelMode);
  const depDate = new Date(trip.departureIso).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.ref}>{trip.reference}</Text>
        <View style={styles.badges}>
          {trip.isDemo ? <StatusBadge label="DEMO" tone="orange" /> : null}
          <StatusBadge
            label={trip.status.replace('_', ' ').toUpperCase()}
            tone={trip.status === 'active' ? 'success' : 'neutral'}
          />
        </View>
      </View>

      <View style={styles.route}>
        <Text numberOfLines={1} style={styles.city}>
          {trip.originCity}
        </Text>
        <Ionicons name="arrow-forward" size={16} color={Colors.primaryPurple} />
        <Text numberOfLines={1} style={styles.city}>
          {trip.destinationCity}
        </Text>
      </View>

      <View style={styles.metaGrid}>
        <View style={styles.metaItem}>
          <Ionicons name={modeMeta?.icon ?? 'car-outline'} size={15} color={Colors.secondaryText} />
          <Text style={styles.metaText}>{modeMeta?.label ?? trip.travelMode}</Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="scale-outline" size={15} color={Colors.secondaryText} />
          <Text style={styles.metaText}>{trip.availableCapacityKg} kg avail.</Text>
        </View>
        <View style={styles.metaItem}>
          <Ionicons name="time-outline" size={15} color={Colors.secondaryText} />
          <Text style={styles.metaText}>{depDate}</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.feeLabel}>Suggested Demo Fee</Text>
        <Text style={styles.fee}>{formatINR(trip.suggestedFee)}</Text>
      </View>
    </View>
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
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
  },
  feeLabel: {
    ...Typography.caption,
    color: Colors.mutedText,
  },
  fee: {
    ...Typography.subheading,
    color: Colors.primaryPurple,
    fontWeight: '700',
  },
});
