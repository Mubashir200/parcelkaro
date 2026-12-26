import { Slot, router, usePathname } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { BottomNavBar, type BottomNavItem } from '@/components';
import { ROUTES } from '@/constants/routes';
import { Colors } from '@/theme/tokens';

export default function SenderLayout() {
  const pathname = usePathname();
  const hideNav = pathname.includes('/sender/book');

  const activeKey = pathname.includes('/sender/parcels')
    ? 'parcels'
    : pathname.includes('/sender/track')
      ? 'track'
      : pathname.includes('/sender/profile')
        ? 'profile'
        : 'home';

  const items: readonly BottomNavItem[] = [
    {
      key: 'home',
      label: 'Home',
      icon: 'home-outline',
      activeIcon: 'home',
      onPress: () => router.replace(ROUTES.senderHome),
    },
    {
      key: 'parcels',
      label: 'My Parcels',
      icon: 'cube-outline',
      activeIcon: 'cube',
      onPress: () => router.replace('/sender/parcels'),
    },
    {
      key: 'track',
      label: 'Track',
      icon: 'navigate-outline',
      activeIcon: 'navigate',
      onPress: () => router.replace('/sender/track'),
    },
    {
      key: 'profile',
      label: 'Profile',
      icon: 'person-outline',
      activeIcon: 'person',
      onPress: () => router.replace('/sender/profile'),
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
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
  },
});
