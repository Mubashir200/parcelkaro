import { router } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppCard, AppHeader, EmptyState, NotificationItem } from '@/components';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import { Colors, Spacing, Typography } from '@/theme/tokens';

export default function NotificationsScreen() {
  const {
    store,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useParcelkaroData();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <AppHeader
        title="Notifications"
        subtitle={`${unreadNotificationsCount} unread`}
        onBack={() => router.back()}
        rightAction={
          unreadNotificationsCount > 0 ? (
            <Pressable onPress={() => void markAllNotificationsRead()} hitSlop={8}>
              <Text style={styles.markAll}>Read all</Text>
            </Pressable>
          ) : undefined
        }
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        {store.notifications.length === 0 ? (
          <AppCard>
            <EmptyState
              iconName="notifications-off-outline"
              title="All caught up"
              description="Booking, matching, pickup, transit, and delivery alerts appear here."
            />
          </AppCard>
        ) : (
          <View style={styles.list}>
            {store.notifications.map((note) => (
              <NotificationItem
                key={note.id}
                notification={note}
                onPress={() => void markNotificationRead(note.id)}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, paddingBottom: Spacing.xxl },
  markAll: { ...Typography.label, color: Colors.primaryPurple },
  list: { gap: Spacing.sm },
});
