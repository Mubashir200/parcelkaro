import { GestureHandlerRootView } from 'react-native-gesture-handler';

import * as Linking from 'expo-linking';
import { Stack, router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { BrandedSplashScreen } from '@/components';
import { APP_IDENTITY } from '@/constants/config';
import { ROUTES } from '@/constants/routes';
import { AppProvider, useApp } from '@/contexts/AppContext';
import { ParcelkaroDataProvider, useParcelkaroData } from '@/contexts/ParcelkaroDataContext';
import { isOAuthBrowserActive } from '@/services/authService';
import { Colors } from '@/theme/tokens';

void SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { isHydrating } = useApp();
  const { ready } = useParcelkaroData();
  const [bypassOverlay, setBypassOverlay] = useState(false);

  useEffect(() => {
    // Hand off immediately from the static native splash to the animated Parcelkaro launch screen.
    void SplashScreen.hideAsync();
  }, []);

  useEffect(() => {
    const subscription = Linking.addEventListener('url', ({ url }) => {
      // Skip when WebBrowser.openAuthSessionAsync is already handling this OAuth callback URL.
      if (isOAuthBrowserActive()) return;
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

  const initializing = (isHydrating || !ready) && !bypassOverlay;

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background },
          animation: 'fade_from_bottom',
        }}
      />
      {initializing ? (
        <View style={StyleSheet.absoluteFill}>
          <BrandedSplashScreen
            message="Preparing your journey..."
            onRetry={() => router.replace(ROUTES.root)}
            onFallbackToAuth={() => {
              setBypassOverlay(true);
              router.replace(ROUTES.auth);
            }}
          />
        </View>
      ) : null}
    </View>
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
