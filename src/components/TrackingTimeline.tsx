import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';
import type { TrackingEvent } from '@/types/models';

interface TrackingTimelineProps {
  events: readonly TrackingEvent[];
}

export function TrackingTimeline({ events }: TrackingTimelineProps) {
  if (events.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No tracking updates yet.</Text>
      </View>
    );
  }

  return (
    <View style={styles.list}>
      {events.map((evt, index) => {
        const isFirst = index === 0;
        const isLast = index === events.length - 1;
        return (
          <View key={evt.id} style={styles.row}>
            <View style={styles.rail}>
              <View style={[styles.dot, isFirst && styles.dotActive]}>
                {isFirst ? (
                  <Ionicons name="checkmark" size={11} color={Colors.white} />
                ) : null}
              </View>
              {!isLast ? <View style={styles.line} /> : null}
            </View>
            <View style={[styles.content, !isLast && styles.contentSpaced]}>
              <View style={styles.titleRow}>
                <Text style={[styles.title, isFirst && styles.titleActive]}>{evt.title}</Text>
                {evt.isSimulated ? (
                  <Text style={styles.demoTag}>DEMO</Text>
                ) : null}
              </View>
              <Text style={styles.desc}>{evt.description}</Text>
              <Text style={styles.meta}>
                {evt.locationLabel ? `${evt.locationLabel} · ` : ''}
                {new Date(evt.timestamp).toLocaleString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingTop: Spacing.xs,
  },
  empty: {
    paddingVertical: Spacing.lg,
    alignItems: 'center',
  },
  emptyText: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  rail: {
    alignItems: 'center',
    width: 20,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: Radius.pill,
    borderWidth: 2,
    borderColor: Colors.lavenderBorder,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  dotActive: {
    width: 20,
    height: 20,
    borderColor: Colors.primaryPurple,
    backgroundColor: Colors.primaryPurple,
  },
  line: {
    flex: 1,
    width: 2,
    backgroundColor: Colors.lavenderBorder,
    marginVertical: 4,
  },
  content: {
    flex: 1,
  },
  contentSpaced: {
    paddingBottom: Spacing.lg,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  title: {
    ...Typography.bodyMedium,
    color: Colors.mainText,
    fontWeight: '600',
    flexShrink: 1,
  },
  titleActive: {
    color: Colors.deepPurple,
    fontWeight: '700',
  },
  demoTag: {
    ...Typography.micro,
    color: '#B45309',
    backgroundColor: Colors.orangeSoft,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: Radius.sm,
  },
  desc: {
    ...Typography.caption,
    color: Colors.secondaryText,
    marginTop: 2,
  },
  meta: {
    ...Typography.micro,
    color: Colors.mutedText,
    marginTop: 4,
    fontWeight: '500',
  },
});
