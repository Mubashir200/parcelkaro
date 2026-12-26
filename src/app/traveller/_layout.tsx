import { Slot, router, usePathname } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { BottomNavBar, type BottomNavItem } from '@/components';
import { ROUTES } from '@/constants/routes';
import { Colors } from '@/theme/tokens';

export default function TravellerLayout() {
  const pathname = usePathname();
  const hideNav =
    pathname.includes('/traveller/add-trip') ||
    pathname.includes('/traveller/delivery-flow') ||
    pathname.includes('/traveller/parcel-details');

  const activeKey = pathname.includes('/traveller/trips')
    ? 'trips'
    : pathname.includes('/traveller/deliveries')
      ? 'deliveries'
      : pathname.includes('/traveller/earnings')
        ? 'earnings'
        : pathname.includes('/traveller/profile')
          ? 'profile'
          : 'home';

  const items: readonly BottomNavItem[] = [
    {
      key: 'home',
      label: 'Home',
      icon: 'home-outline',
      activeIcon: 'home',
      onPress: () => router.replace(ROUTES.travellerHome),
    },
    {
      key: 'trips',
      label: 'My Trips',
      icon: 'map-outline',
      activeIcon: 'map',
      onPress: () => router.replace('/traveller/trips'),
    },
    {
      key: 'deliveries',
      label: 'Deliveries',
      icon: 'cube-outline',
      activeIcon: 'cube',
      onPress: () => router.replace('/traveller/deliveries'),
    },
    {
      key: 'earnings',
      label: 'Earnings',
      icon: 'wallet-outline',
      activeIcon: 'wallet',
      onPress: () => router.replace('/traveller/earnings'),
    },
    {
      key: 'profile',
      label: 'Profile',
      icon: 'person-outline',
      activeIcon: 'person',
      onPress: () => router.replace('/traveller/profile'),
    },
  ];

  return (
    <View style={styles.root}>
      <View style={styles.content}>
        <Slot />
      </View>
      {!hideNav ? <BottomNavBar items={items} activeKey={activeKey} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  content: { flex: 1 },
});
