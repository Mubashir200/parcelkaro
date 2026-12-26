import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatRelativeTime } from '@/services/notificationService';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';
import type { AppNotification } from '@/types/models';

const ICON_MAP: Record<AppNotification['type'], React.ComponentProps<typeof Ionicons>['name']> = {
  booking: 'cube-outline',
  match: 'people-outline',
  pickup: 'hand-left-outline',
  transit: 'navigate-outline',
  delivery: 'checkmark-circle-outline',
  trip: 'car-outline',
  kyc: 'shield-checkmark-outline',
  payment: 'wallet-outline',
  system: 'information-circle-outline',
};

interface NotificationItemProps {
  notification: AppNotification;
  onPress: () => void;
}

export function NotificationItem({ notification, onPress }: NotificationItemProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, !notification.read && styles.unread]}
    >
      <View style={styles.iconCircle}>
        <Ionicons name={ICON_MAP[notification.type]} size={20} color={Colors.primaryPurple} />
      </View>
      <View style={styles.copy}>
        <View style={styles.titleRow}>
          <Text numberOfLines={1} style={styles.title}>
            {notification.title}
          </Text>
          {!notification.read ? <View style={styles.dot} /> : null}
        </View>
        <Text style={styles.message}>{notification.message}</Text>
        <Text style={styles.meta}>
          {formatRelativeTime(notification.timestamp)}
          {notification.isSimulated ? ' · DEMO' : ''}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: Spacing.md,
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  unread: {
    backgroundColor: '#FAF8FF',
    borderColor: Colors.lavenderBorder,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: Radius.pill,
    backgroundColor: Colors.lightLavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  title: {
    ...Typography.label,
    color: Colors.mainText,
    flex: 1,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.orangeAccent,
  },
  message: {
    ...Typography.caption,
    color: Colors.secondaryText,
  },
  meta: {
    ...Typography.micro,
    color: Colors.mutedText,
    marginTop: 2,
    fontWeight: '500',
  },
});
