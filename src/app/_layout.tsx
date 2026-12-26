import { GestureHandlerRootView } from 'react-native-gesture-handler';

import * as Linking from 'expo-linking';
import { Stack, router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { APP_IDENTITY } from '@/constants/config';
import { AppProvider, useApp } from '@/contexts/AppContext';
import { ParcelkaroDataProvider, useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import { Colors } from '@/theme/tokens';

void SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { isHydrating } = useApp();
  const { ready } = useParcelkaroData();

  useEffect(() => {
    if (!isHydrating && ready) {
      void SplashScreen.hideAsync();
    }
  }, [isHydrating, ready]);

  useEffect(() => {
    const subscription = Linking.addEventListener('url', ({ url }) => {
      if (url.includes(APP_IDENTITY.authCallbackPath)) {
        router.replace({
          pathname: '/auth/callback',
          params: { url },
        });
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background },
          animation: 'fade_from_bottom',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
        <Stack.Screen name="auth/index" />
        <Stack.Screen name="auth/signup" />
        <Stack.Screen name="auth/callback" />
        <Stack.Screen name="role-selection" />
        <Stack.Screen name="stage-status" />
        <Stack.Screen name="sender-setup" />
        <Stack.Screen name="traveller-setup" />
        <Stack.Screen name="traveller-kyc" />
        <Stack.Screen name="sender" />
        <Stack.Screen name="traveller" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="payments" />
        <Stack.Screen name="saved-addresses" />
        <Stack.Screen name="support" />
        <Stack.Screen name="admin" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <AppProvider>
          <ParcelkaroDataProvider>
            <RootNavigator />
          </ParcelkaroDataProvider>
        </AppProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
});
