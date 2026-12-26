import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppCard, AppHeader, ChipSelector, EmptyState, ParcelCard } from '@/components';
import { PARCEL_CATEGORIES } from '@/constants/domain';
import { useApp } from '@/contexts/AppContext';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import { Colors, Spacing, Typography } from '@/theme/tokens';

export default function FindParcelsScreen() {
  const { appMode } = useApp();
  const { store } = useParcelkaroData();
  const isDemo = appMode !== 'live';
  const [catFilter, setCatFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'earnings'>('newest');

  const results = useMemo(() => {
    const base = isDemo
      ? store.parcels.filter(
          (p) => p.status === 'pending' && !store.declinedParcelIds.includes(p.id),
        )
      : [];
    const filtered = catFilter === 'all' ? base : base.filter((p) => p.category === catFilter);
    return [...filtered].sort((a, b) =>
      sortBy === 'earnings'
        ? b.price.travellerPayout - a.price.travellerPayout
        : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [catFilter, isDemo, sortBy, store.declinedParcelIds, store.parcels]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <AppHeader
        title="Find Parcels"
        subtitle={isDemo ? 'Shared Demo requests' : 'Live requests'}
        onBack={() => router.back()}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.label}>Category</Text>
        <ChipSelector
          options={[
            { value: 'all', label: 'All' },
            ...PARCEL_CATEGORIES.map((c) => ({ value: c.value, label: c.label })),
          ]}
          selected={[catFilter]}
          onToggle={setCatFilter}
        />

        <Text style={styles.label}>Sort By</Text>
        <ChipSelector
          options={[
            { value: 'newest', label: 'Newest First' },
            { value: 'earnings', label: 'Highest Demo Earnings' },
          ]}
          selected={[sortBy]}
          onToggle={setSortBy}
        />

        {results.length === 0 ? (
          <AppCard>
            <EmptyState
              iconName="cube-outline"
              title="No matching parcels"
              description="Book a demo parcel in Sender Mode or change your filter."
            />
          </AppCard>
        ) : (
          <View style={styles.list}>
            {results.map((parcel) => (
              <ParcelCard
                key={parcel.id}
                parcel={parcel}
                showEarningsInstead
                actionLabel="View & Accept"
                onPress={() =>
                  router.push({
                    pathname: '/traveller/parcel-details',
                    params: { parcelId: parcel.id },
                  })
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
  scroll: { padding: Spacing.xl, gap: Spacing.md, paddingBottom: Spacing.xxxl },
  label: { ...Typography.label, color: Colors.secondaryText },
  list: { gap: Spacing.md, marginTop: Spacing.xs },
});
