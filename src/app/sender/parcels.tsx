import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton, AppCard, ChipSelector, EmptyState, ParcelCard } from '@/components';
import { useApp } from '@/contexts/AppContext';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import { Colors, Spacing, Typography } from '@/theme/tokens';
import type { ParcelStatus } from '@/types/models';

type FilterKey = 'all' | ParcelStatus;

const FILTERS: readonly { value: FilterKey; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'matched', label: 'Matched' },
  { value: 'picked_up', label: 'Picked Up' },
  { value: 'in_transit', label: 'In Transit' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function SenderParcelsScreen() {
  const { appMode } = useApp();
  const { store } = useParcelkaroData();
  const isDemo = appMode !== 'live';
  const [filter, setFilter] = useState<FilterKey>('all');

  const filtered = useMemo(() => {
    const base = isDemo ? store.parcels : [];
    if (filter === 'all') return base;
    return base.filter((p) => p.status === filter);
  }, [filter, isDemo, store.parcels]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>My Parcels</Text>
          <View style={styles.bookBtn}>
            <AppButton label="+ Book" size="md" onPress={() => router.push('/sender/book')} />
          </View>
        </View>

        <ChipSelector
          options={FILTERS}
          selected={[filter]}
          onToggle={(v) => setFilter(v)}
        />

        {filtered.length === 0 ? (
          <AppCard>
            <EmptyState
              iconName="cube-outline"
              title="No parcels found"
              description={
                filter === 'all'
                  ? 'Book your first parcel to track it end to end.'
                  : `No parcels currently in "${filter.replace('_', ' ')}" state.`
              }
              actionLabel="Book a Parcel"
              onAction={() => router.push('/sender/book')}
            />
          </AppCard>
        ) : (
          <View style={styles.list}>
            {filtered.map((parcel) => (
              <ParcelCard
                key={parcel.id}
                parcel={parcel}
                actionLabel="Track"
                onPress={() =>
                  router.push({ pathname: '/sender/track', params: { parcelId: parcel.id } })
                }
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
  scroll: { padding: Spacing.xl, gap: Spacing.lg, paddingBottom: Spacing.xxxl },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { ...Typography.display, color: Colors.mainText },
  bookBtn: { minWidth: 100 },
  list: { gap: Spacing.md },
});
