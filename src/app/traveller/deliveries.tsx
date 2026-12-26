import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppCard, ChipSelector, DeliveryCard, EmptyState } from '@/components';
import { useApp } from '@/contexts/AppContext';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import { Colors, Spacing, Typography } from '@/theme/tokens';
import type { ParcelStatus } from '@/types/models';

type TabKey = 'all' | ParcelStatus;

const TABS: readonly { value: TabKey; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'matched', label: 'Accepted' },
  { value: 'pickup_pending', label: 'Pickup Pending' },
  { value: 'picked_up', label: 'Picked Up' },
  { value: 'in_transit', label: 'In Transit' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function TravellerDeliveriesScreen() {
  const { appMode } = useApp();
  const { store } = useParcelkaroData();
  const isDemo = appMode !== 'live';
  const [tab, setTab] = useState<TabKey>('all');

  const deliveries = useMemo(() => {
    const base = isDemo ? store.deliveries : [];
    if (tab === 'all') return base;
    return base.filter((d) => d.status === tab);
  }, [isDemo, store.deliveries, tab]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>My Deliveries</Text>

        <ChipSelector options={TABS} selected={[tab]} onToggle={setTab} />

        {deliveries.length === 0 ? (
          <AppCard>
            <EmptyState
              iconName="cube-outline"
              title="No deliveries here"
              description="Accept a parcel request from Find Parcels to manage its pickup and OTP handover."
              actionLabel="Find Parcels"
              onAction={() => router.push('/traveller/find-parcels')}
            />
          </AppCard>
        ) : (
          <View style={styles.list}>
            {deliveries.map((dlv) => {
              const parcel = store.parcels.find((p) => p.id === dlv.parcelId);
              return (
                <DeliveryCard
                  key={dlv.id}
                  delivery={dlv}
                  parcel={parcel}
                  onPress={() =>
                    router.push({
                      pathname: '/traveller/delivery-flow',
                      params: { parcelId: dlv.parcelId },
                    })
                  }
                />
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, gap: Spacing.lg, paddingBottom: Spacing.xxxl },
  title: { ...Typography.display, color: Colors.mainText },
  list: { gap: Spacing.md },
});
