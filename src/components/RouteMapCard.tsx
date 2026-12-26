import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { StatusBadge } from '@/components/StatusBadge';
import { findCityCoords } from '@/constants/domain';
import { calculateDistanceKm } from '@/services/locationService';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import type { Coordinates } from '@/types/models';

interface RouteMapCardProps {
  originCity: string;
  destinationCity: string;
  originCoords?: Coordinates | null;
  destinationCoords?: Coordinates | null;
  transitProgressPct?: number;
  isDemo?: boolean;
  label?: string;
}

export function RouteMapCard({
  originCity,
  destinationCity,
  originCoords,
  destinationCoords,
  transitProgressPct = 0,
  isDemo = true,
  label,
}: RouteMapCardProps) {
  const start = originCoords ?? findCityCoords(originCity || 'Bengaluru');
  const end = destinationCoords ?? findCityCoords(destinationCity || 'Hyderabad');
  const distanceKm = calculateDistanceKm(start, end);
  const clamped = Math.max(0, Math.min(100, transitProgressPct));

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <StatusBadge
          label={label ?? (isDemo ? 'DEMO ROUTE PREVIEW' : 'COORDINATE PREVIEW')}
          tone={isDemo ? 'orange' : 'info'}
          iconName="map-outline"
        />
        <Text style={styles.distance}>~{distanceKm} km</Text>
      </View>

      <View style={styles.mapCanvas}>
        <View style={styles.gridLineH1} />
        <View style={styles.gridLineH2} />
        <View style={styles.gridLineV1} />
        <View style={styles.gridLineV2} />

        <View style={styles.routeTrack}>
          <View style={styles.dashedLine} />
          <View style={[styles.progressFill, { width: `${clamped}%` }]} />

          <View style={[styles.pin, styles.pinOrigin]}>
            <Ionicons name="radio-button-on" size={16} color={Colors.white} />
          </View>

          {clamped > 0 && clamped < 100 ? (
            <View style={[styles.pinMoving, { left: `${Math.min(88, Math.max(8, clamped))}%` }]}>
              <Ionicons name="cube" size={14} color={Colors.white} />
            </View>
          ) : null}

          <View style={[styles.pin, styles.pinDest]}>
            <Ionicons name="location" size={16} color={Colors.white} />
          </View>
        </View>

        <View style={styles.cityLabels}>
          <View style={styles.cityCol}>
            <Text style={styles.cityTag}>PICKUP</Text>
            <Text numberOfLines={1} style={styles.cityName}>
              {originCity || 'Origin'}
            </Text>
          </View>
          <View style={[styles.cityCol, styles.cityColRight]}>
            <Text style={styles.cityTag}>DESTINATION</Text>
            <Text numberOfLines={1} style={styles.cityName}>
              {destinationCity || 'Destination'}
            </Text>
          </View>
        </View>
      </View>

      <Text style={styles.caption}>
        {isDemo
          ? 'Simulated route preview using approximate city coordinates — not live GPS tracking.'
          : 'Route estimate computed from foreground GPS / selected city coordinates.'}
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
    gap: Spacing.md,
    ...Shadows.card,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  distance: {
    ...Typography.label,
    color: Colors.deepPurple,
  },
  mapCanvas: {
    backgroundColor: '#F3F0FF',
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    overflow: 'hidden',
    position: 'relative',
    minHeight: 136,
    justifyContent: 'space-between',
  },
  gridLineH1: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '33%',
    height: 1,
    backgroundColor: '#E4DDF8',
  },
  gridLineH2: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '68%',
    height: 1,
    backgroundColor: '#E4DDF8',
  },
  gridLineV1: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '28%',
    width: 1,
    backgroundColor: '#E4DDF8',
  },
  gridLineV2: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '72%',
    width: 1,
    backgroundColor: '#E4DDF8',
  },
  routeTrack: {
    height: 36,
    justifyContent: 'center',
    position: 'relative',
    marginVertical: Spacing.sm,
  },
  dashedLine: {
    position: 'absolute',
    left: 16,
    right: 16,
    height: 4,
    borderRadius: Radius.pill,
    backgroundColor: '#D6CBF5',
  },
  progressFill: {
    position: 'absolute',
    left: 16,
    height: 4,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primaryPurple,
    maxWidth: '90%',
  },
  pin: {
    width: 30,
    height: 30,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    ...Shadows.subtle,
  },
  pinOrigin: {
    left: 0,
    backgroundColor: Colors.primaryPurple,
  },
  pinDest: {
    right: 0,
    backgroundColor: Colors.orangeAccent,
  },
  pinMoving: {
    position: 'absolute',
    width: 26,
    height: 26,
    borderRadius: Radius.pill,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -13,
    ...Shadows.subtle,
  },
  cityLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  cityCol: {
    flex: 1,
  },
  cityColRight: {
    alignItems: 'flex-end',
  },
  cityTag: {
    ...Typography.micro,
    color: Colors.mutedText,
  },
  cityName: {
    ...Typography.subheading,
    color: Colors.mainText,
  },
  caption: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
});
