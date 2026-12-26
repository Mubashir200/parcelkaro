import { router } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton, AppCard, EmptyState, TripCard } from '@/components';
import { useApp } from '@/contexts/AppContext';
import { useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import { Colors, Spacing, Typography } from '@/theme/tokens';

export default function TravellerTripsScreen() {
  const { appMode } = useApp();
  const { store } = useParcelkaroData();
  const trips = appMode === 'live' ? [] : store.trips;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.headRow}>
          <Text style={styles.title}>My Trips</Text>
          <View style={styles.addBtn}>
            <AppButton
              label="+ Add Trip"
              size="md"
              onPress={() => router.push('/traveller/add-trip')}
            />
          </View>
        </View>

        {trips.length === 0 ? (
          <AppCard>
            <EmptyState
              iconName="map-outline"
              title="No trips published yet"
              description="Add your upcoming journey so matching parcel requests can find you."
              actionLabel="Add a Demo Trip"
              onAction={() => router.push('/traveller/add-trip')}
            />
          </AppCard>
        ) : (
          <View style={styles.list}>
            {trips.map((trip) => (
              <TripCard key={trip.id} trip={trip} />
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
  headRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { ...Typography.display, color: Colors.mainText },
  addBtn: { minWidth: 112 },
  list: { gap: Spacing.md },
});
